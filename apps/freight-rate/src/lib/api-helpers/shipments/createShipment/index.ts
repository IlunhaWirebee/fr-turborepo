import { CreateShipmentCarrierRate, TaiCreateShipmentResponse } from '@/@types/TAI';
import { Auth0_TokenUserData } from '@/@types/main';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { FIRST_PICKUP, LAST_DROP } from '@/constants/dashboard';
import {
  cancelStripePaymentIntent,
  captureStripePaymentIntent,
  updatePaymentIntentDescription,
} from '@/lib/api-helpers/stripe';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { db } from '@/server/db';
import { quoteItems } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/services/logsApiProvider';
import Stripe from 'stripe';
import { StripePaymentTypes } from '@/@types/Payments';
import { updateDisclaimerAgreementById } from '@/lib/api-helpers/disclaimerAgreements';
import { updateShipmentStops } from '@/lib/api-helpers/shipmentStops';
import { saveStripeTransaction } from '@/lib/api-helpers/shipmentTransactions';
import { insertShipmentDocuments } from '@/lib/api-helpers/shipmentDocuments';
import { insertItemCatalogFromShipmentBody } from '@/lib/api-helpers/itemCatalog';
import {
  createInternalShipment,
  CUSTOM_REFERENCE_NUMBER_3,
  getCompanyPreviousShipmentsCount,
} from '@/lib/api-helpers/shipments';

export const PALLET_TYPE_NAME = 'Pallet';
export const PALLET_TYPE_VALUE = '120';
const BILL_OF_LANDING = 'BOL';
const FQF_ROLE = 'fqf';

async function sendShipmentWarningEmailToAdmins(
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

export const initShipmentCreation = async (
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
          value: previousCustomerShipmentsCount + 1,
          referenceType: CUSTOM_REFERENCE_NUMBER_3,
        },
      ];
    }
    const shipmentResponse: TaiCreateShipmentResponse = await createTaiShipment(shipmentBody);

    logger.info(
      `<initShipmentCreation> Shipment successfully created in tai ${shipmentResponse.shipmentID}`,
    );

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

    const pickUp = createShipmentBody.stops.find((stop) => stop.stopType === FIRST_PICKUP);
    const dropOff = createShipmentBody.stops.find((stop) => stop.stopType === LAST_DROP);
    const formattedPickUpCity =
      pickUp &&
      pickUp?.city.toLowerCase().charAt(0).toUpperCase() + pickUp?.city.toLowerCase().slice(1);
    const pickupLocation = pickUp && `${formattedPickUpCity}, ${pickUp.state} ${pickUp.zipCode}`;
    const formattedDropOffCity =
      dropOff &&
      dropOff?.city.toLowerCase().charAt(0).toUpperCase() + dropOff?.city.toLowerCase().slice(1);
    const dropOffLocation =
      dropOff && `${formattedDropOffCity}, ${dropOff.state} ${dropOff.zipCode}`;
    const shipmentType = createShipmentBody.shipmentType === 'ltl' ? 'LTL' : 'Truckload';
    const shipmentsBody = {
      shipmentId: shipmentResponse.shipmentID,
      companyId,
      staffId,
      auth0UserId,
      deliveryDate: dropOff?.estimatedCloseDateTime,
      pickupLocation,
      dropOffLocation,
      stackable: createShipmentBody.stackable,
      carrierSCAC: shipmentResponse.priceDetail.carrierSCAC,
      carrierName: shipmentResponse.priceDetail.carrierName,
      priceTotal: carrierRate.priceTotal,
      priceLineHaul: carrierRate.priceLineHaul,
      priceFuelSurcharge: carrierRate.priceFuelSurcharge,
      accessorialsSum: carrierRate.accessorialsSum,
      totalSell: shipmentResponse.priceDetail.priceTotal,
      paidAmount: createShipmentBody.amount,
      status: shipmentResponse.shipmentStatus,
      taiStatus: shipmentResponse.shipmentStatus,
      shipmentType,
      weightUnits: createShipmentBody.weightUnits,
      dimensionUnits: createShipmentBody.dimensionUnits,
      createdByRole: FQF_ROLE,
      createdShipmentNumberPosition: previousCustomerShipmentsCount + 1,
    };

    const insertId = await createInternalShipment({
      ...shipmentsBody,
      initialTaiShipmentJson: createShipmentBody,
      paymentStatus:
        stripePaymentType === StripePaymentTypes.US_BANK_ACCOUNT
          ? shipmentPaymentStatuses.pending
          : shipmentPaymentStatuses.paid,
    });

    if (carrierRate.priceTotal !== shipmentResponse.priceDetail.priceTotal) {
      await sendShipmentWarningEmailToAdmins(
        shipmentResponse,
        carrierRate,
        shipmentRequestTime,
        getQuoteRateRequest,
        getQuoteRateResponse,
        createShipmentBody,
      );
    }

    const shipmentsDocumentsBody = {
      shipmentId: shipmentResponse.shipmentID,
      attachmentUrl: shipmentResponse.billOfLadingURL,
      attachmentType: BILL_OF_LANDING,
    };

    await Promise.all([
      insertShipmentDocuments([shipmentsDocumentsBody]),
      insertItemCatalogFromShipmentBody({
        shipmentBody: createShipmentBody,
        insertId,
        companyId,
        staffId,
        isShipmentItem: true,
        auth0UserId,
      }),
      updateShipmentStops(shipmentResponse.shipmentID, createShipmentBody.stops),
      db
        .update(quoteItems)
        .set({ shipmentId: shipmentResponse.shipmentID })
        .where(eq(quoteItems.id, quoteId)),
    ]);
    logger.info('Shipment successfully created in freight rate', {
      shipmentId: shipmentResponse.shipmentID,
    });
  } catch (e: any) {
    logger.error(`<initShipmentCreation> ${JSON.stringify(createShipmentBody)}`, e);

    if (paymentIntent) {
      await cancelStripePaymentIntent(paymentIntent.id);
      return;
    }
  }
};
