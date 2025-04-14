import {
  CreateShipmentBody,
  CreateShipmentCarrierRate,
  TaiCreateShipmentResponse,
} from '@/@types/TAI';
import { Auth0_TokenUserData } from '@/@types/main';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { packagingListForInLb } from '@/components/LineItems/Constants';
import { FIRST_PICKUP, LAST_DROP } from '@/constants/dashboard';
import { saveStripeTransaction, updateShipmentStops } from '@/lib/apiDrizzleHelpers';
import { apiHelpers } from '@/lib/apiHelpers';
import {
  cancelStripePaymentIntent,
  captureStripePaymentIntent,
  updatePaymentIntentDescription,
} from '@/lib/api-helpers/stripe';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { db } from '@/server/db';
import {
  itemCatalog,
  quoteItems,
  shipmentsDocuments,
  shipmentTransactions,
} from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import Stripe from 'stripe';
import { cancelTransfer, getDwollaApiAccessToken } from '@/lib/dwollaApiHelpers';
import {
  createInternalShipment,
  CUSTOM_REFERENCE_NUMBER_3,
  getCompanyPreviousShipmentsCount,
  sendDwollaTransactionEmail,
} from '@/lib/api-helpers/shipments';
import { StripePaymentTypes } from '@/@types/Payments';
import { updateDisclaimerAgreementById } from '@/lib/api-helpers/disclaimerAgreements';

const PALLET_TYPE_NAME = 'Pallet';
const PALLET_TYPE_VALUE = '120';
const BILL_OF_LANDING = 'BOL';
const FQF_ROLE = 'fqf';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const {
    shipmentBody,
    quoteId,
    carrierRate,
    paymentIntent,
    getQuoteRateRequest,
    getQuoteRateResponse,
    dwollaTransactionId,
    stripePaymentType,
    disclaimerId,
  }: CreateShipmentBody = req.body;

  try {
    if (!shipmentBody.shipmentType || !shipmentBody.carrierSCAC) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = apiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    logger.info(`User ${userData.email} tries to create shipment with:`, {
      shipmentBody,
      carrierRate,
      getQuoteRateRequest,
      getQuoteRateResponse,
    });

    const companyId = userData.customerId;
    const staffId = userData.staffId;
    const auth0UserId = userData.sub;

    initShipmentCreation(
      shipmentBody,
      quoteId,
      carrierRate,
      paymentIntent,
      userData,
      companyId,
      staffId,
      auth0UserId,
      getQuoteRateRequest,
      getQuoteRateResponse,
      dwollaTransactionId,
      stripePaymentType,
      disclaimerId,
    );
    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
const initShipmentCreation = async (
  createShipmentBody: any,
  quoteId: number,
  carrierRate: CreateShipmentCarrierRate,
  paymentIntent: Stripe.PaymentIntent | null,
  userData: Auth0_TokenUserData,
  companyId: string,
  staffId: string,
  auth0UserId: string,
  getQuoteRateRequest: any,
  getQuoteRateResponse: any,
  dwollaTransactionId?: string,
  stripePaymentType?: StripePaymentTypes,
  disclaimerId?: number,
) => {
  const { createTaiShipment } = taiApiHelpers();
  const shipmentRequestTime = new Date().toISOString();
  try {
    const previousCustomerShipmentsCount = await getCompanyPreviousShipmentsCount(companyId);

    const shipmentBody = { ...createShipmentBody };
    if (previousCustomerShipmentsCount > 0) {
      shipmentBody.shipmentReferenceNumbers = [
        {
          value: previousCustomerShipmentsCount,
          referenceType: CUSTOM_REFERENCE_NUMBER_3,
        },
      ];
    }
    console.log('🚀 ~ shipmentBody:', shipmentBody);
    const shipmentResponse: TaiCreateShipmentResponse = await createTaiShipment(shipmentBody);

    logger.info('Shipment successfully created in tai', {
      shipmentId: shipmentResponse.shipmentID,
    });

    if (paymentIntent && disclaimerId) {
      updateDisclaimerAgreementById(
        {
          shipmentId: shipmentResponse.shipmentID,
          paymentAttemptId: paymentIntent.latest_charge as string,
        },
        disclaimerId,
      );
    }
    if (paymentIntent && stripePaymentType === StripePaymentTypes.CARD) {
      captureStipePIandSaveCharge(paymentIntent, companyId, shipmentResponse.shipmentID, userData);
    }
    if (paymentIntent && stripePaymentType === StripePaymentTypes.US_BANK_ACCOUNT) {
      saveStripeCharge(paymentIntent, companyId, shipmentResponse.shipmentID, userData);
    }
    if (dwollaTransactionId) {
      await db
        .update(shipmentTransactions)
        .set({ shipmentId: shipmentResponse.shipmentID })
        .where(eq(shipmentTransactions.transactionId, dwollaTransactionId));
      sendDwollaTransactionEmail(shipmentResponse.shipmentID, dwollaTransactionId, userData);
    }

    const pickUp = shipmentBody.stops.find((stop) => stop.stopType === FIRST_PICKUP);
    const dropOff = shipmentBody.stops.find((stop) => stop.stopType === LAST_DROP);
    const formattedPickUpCity =
      pickUp &&
      pickUp?.city.toLowerCase().charAt(0).toUpperCase() + pickUp?.city.toLowerCase().slice(1);
    const pickupLocation = pickUp && `${formattedPickUpCity}, ${pickUp.state} ${pickUp.zipCode}`;
    const formattedDropOffCity =
      dropOff &&
      dropOff?.city.toLowerCase().charAt(0).toUpperCase() + dropOff?.city.toLowerCase().slice(1);
    const dropOffLocation =
      dropOff && `${formattedDropOffCity}, ${dropOff.state} ${dropOff.zipCode}`;
    const shipmentType = shipmentBody.shipmentType === 'ltl' ? 'LTL' : 'Truckload';
    const shipmentsBody = {
      shipmentId: shipmentResponse.shipmentID,
      companyId,
      staffId,
      auth0UserId,
      deliveryDate: dropOff?.estimatedCloseDateTime,
      pickupLocation,
      dropOffLocation,
      stackable: shipmentBody.stackable,
      carrierSCAC: shipmentResponse.priceDetail.carrierSCAC,
      carrierName: shipmentResponse.priceDetail.carrierName,
      priceTotal: carrierRate.priceTotal,
      priceLineHaul: carrierRate.priceLineHaul,
      priceFuelSurcharge: carrierRate.priceFuelSurcharge,
      accessorialsSum: carrierRate.accessorialsSum,
      totalSell: shipmentResponse.priceDetail.priceTotal,
      paidAmount: shipmentBody.amount,
      status: shipmentResponse.shipmentStatus,
      taiStatus: shipmentResponse.shipmentStatus,
      shipmentType,
      weightUnits: shipmentBody.weightUnits,
      dimensionUnits: shipmentBody.dimensionUnits,
      createdByRole: FQF_ROLE,
      shipmentCountWithinCustomer: previousCustomerShipmentsCount,
    };

    const { insertId } = await createInternalShipment({
      ...shipmentsBody,
      initialTaiShipmentJson: shipmentBody,
      paymentStatus:
        dwollaTransactionId || stripePaymentType === StripePaymentTypes.US_BANK_ACCOUNT
          ? shipmentPaymentStatuses.pending
          : shipmentPaymentStatuses.paid,
    });

    const itemsCatalog = shipmentBody.commodities.map((commodity) => {
      return {
        companyId,
        staffId,
        auth0UserId,
        itemDescription: commodity.description,
        nmfc: commodity.nmfc,
        weight: commodity.weightTotal / commodity.handlingQuantity,
        quantity: commodity.handlingQuantity,
        shipmentTableId: insertId,
        packaging:
          commodity.packagingType.toString() === PALLET_TYPE_NAME
            ? PALLET_TYPE_VALUE
            : packagingListForInLb.find((item) => item.label === commodity.packagingType)?.value,
        length: commodity.length,
        width: commodity.width,
        height: commodity.height,
        freightClass: commodity.freightClass,
        hazardousMaterials: commodity.hazardousMaterial,
        UNNumber: commodity.unNumber,
        packingGroup: commodity.packingGroup,
      };
    });
    const shipmentsDocumentsBody = {
      shipmentId: shipmentResponse.shipmentID,
      attachmentUrl: shipmentResponse.billOfLadingURL,
      attachmentType: BILL_OF_LANDING,
    };

    if (carrierRate.priceTotal !== shipmentResponse.priceDetail.priceTotal) {
      await sendWarningEmailToAdmins(
        shipmentResponse,
        carrierRate,
        shipmentRequestTime,
        getQuoteRateRequest,
        getQuoteRateResponse,
        shipmentBody,
      );
    }

    await Promise.all([
      db.insert(shipmentsDocuments).values(shipmentsDocumentsBody),
      db.insert(itemCatalog).values(itemsCatalog),
      updateShipmentStops(shipmentResponse.shipmentID, shipmentBody.stops),
      db
        .update(quoteItems)
        .set({ shipmentId: shipmentResponse.shipmentID })
        .where(eq(quoteItems.id, quoteId)),
    ]);
    logger.info('Shipment successfully created in freight rate', {
      shipmentId: shipmentResponse.shipmentID,
    });
  } catch (e: any) {
    logger.error('Shipment creation error', e);

    if (paymentIntent) {
      await cancelStripePaymentIntent(paymentIntent.id);
      return;
    }
    if (dwollaTransactionId) {
      const dwollaAccessToken = await getDwollaApiAccessToken();
      await cancelTransfer(dwollaTransactionId, dwollaAccessToken);
      return;
    }
  }
};

async function sendWarningEmailToAdmins(
  shipmentResponse: TaiCreateShipmentResponse,
  carrierRate: CreateShipmentCarrierRate,
  shipmentRequestTime: string,
  getQuoteRateRequest: any,
  getQuoteRateResponse: any,
  shipmentBody: any,
) {
  const { sendWarningEmailToAdmins } = sendEmailHelpers();
  const description = `
  Shipment ID: ${
    shipmentResponse.shipmentID
  } has been created with a different amount than the one returned by TAI. The amount in the Freight Rate is $${
    carrierRate.priceTotal
  } and the amount returned by TAI is $${shipmentResponse.priceDetail.priceTotal}.
   <br>
   <hr>
   <br>
   <b>Quote rate request time:</b>
   <code>${getQuoteRateRequest?.createdAt}</code>
   <br>
   <b>Quote rate request:</b>
   <code>${JSON.stringify(getQuoteRateRequest.shippingRequestBody)}</code>
   <br>
   <hr>
   <br>  
   <b>Quote rate response time:</b>
   <code>${getQuoteRateResponse?.createdAt}</code>
   <br>
   <b>Quote rate response:</b>
   <code>${JSON.stringify(getQuoteRateResponse?.quoteRates?.quotes)}</code>
   <br>
   <hr>
   <br>
   <b>Shipment request time:</b>
   <code>${shipmentRequestTime}</code>
   <br>
    <b>Shipment request:</b>
    <code>${JSON.stringify(shipmentBody)}</code>
    <br>
    <hr>
    <br>
    <b>Shipment response time:</b>
    <code>${new Date().toISOString()}</code>
    <br>
    <b>Shipment response:</b>
    <code>${JSON.stringify(shipmentResponse)}</code>

  `;

  await sendWarningEmailToAdmins(description);
}

async function captureStipePIandSaveCharge(
  paymentIntent: Stripe.PaymentIntent,
  companyId: string,
  shipmentId: number,
  userData: Auth0_TokenUserData,
) {
  await captureStripePaymentIntent(paymentIntent.id);
  await saveStripeCharge(paymentIntent, companyId, shipmentId, userData);
}

async function saveStripeCharge(
  paymentIntent: Stripe.PaymentIntent,
  companyId: string,
  shipmentId: number,
  userData: Auth0_TokenUserData,
) {
  await updatePaymentIntentDescription(paymentIntent.id, `Shipment ID: ${shipmentId}`);
  await saveStripeTransaction(paymentIntent, companyId, shipmentId, userData);
}
