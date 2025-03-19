import { ExtraChargeEmailBody } from '@/@types/EmailTemplates';
import { TaiInvoice } from '@/@types/Shipments';
import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { initTransactionsInTaiInvoice } from '@/lib/apiPaymentHelpers';
import { authHelpers } from '@/lib/authHelpers';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import {
  deleteAllShipmentPriceLineItems,
  getShipmentPaidAmountFromTransactions,
} from '@/lib/api-helpers/shipments';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { db } from '@/server/db';
import {
  extraCharges,
  invoices,
  Shipment,
  shipments,
  shipmentsPriceLineItems,
  shipmentTransactions,
} from '@/server/db/schema';
import axios from 'axios';
import { and, eq, inArray, isNull, not, or } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { excludedStatuses } from '@/constants/dwolla';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const invoiceBody: TaiInvoice = req.body;
    logger.info('Create invoice body', { invoiceBody });

    const { authorization } = req.headers;

    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    initInvoiceCreationLogic(invoiceBody);

    return res.status(200).json({
      success: true,
      massage: 'Invoice is fully paid',
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const initInvoiceCreationLogic = async (invoiceBody: TaiInvoice) => {
  await new Promise((resolve) => setTimeout(resolve, 30_000));
  try {
    const currentShipment = await db
      .select()
      .from(shipments)
      .where(eq(shipments.shipmentId, invoiceBody.shipmentId));

    if (!currentShipment.length) {
      logger.info(
        `<initInvoiceCreationLogic> - shipment not found in FR, shipment id ${invoiceBody.shipmentId}`,
      );
      return;
    }

    if (invoiceBody.isRevision) {
      await updateShipment(invoiceBody.shipmentId, invoiceBody.invoiceId);
    }

    await saveInvoice(invoiceBody);
    syncShipmentPaymentLineItems(
      invoiceBody.shipmentId,
      invoiceBody.payerOrganization.organizationId,
    );

    if (invoiceBody.isCreatedFromTaiAfterSync) {
      return;
    }

    const [shipmentTransactionsNotAddedToInvoice, allShipmentTransactions] = await Promise.all([
      db
        .select()
        .from(shipmentTransactions)
        .where(
          and(
            eq(shipmentTransactions.shipmentId, invoiceBody.shipmentId),
            eq(shipmentTransactions.isAddedToTaiInvoice, false),
            or(
              isNull(shipmentTransactions.status),
              not(inArray(shipmentTransactions.status, excludedStatuses)),
            ),
          ),
        ),
      db
        .select()
        .from(shipmentTransactions)
        .where(eq(shipmentTransactions.shipmentId, invoiceBody.shipmentId)),
    ]);

    if (!currentShipment[0].companyId) {
      logger.warn(
        `<initInvoiceCreationLogic> - shipment not found in FR, shipment id ${invoiceBody.shipmentId}`,
      );
      return;
    }

    const shipmentPaidAmount = getShipmentPaidAmountFromTransactions(allShipmentTransactions);
    logger.info(
      `<initInvoiceCreationLogic> - shipment paid amount for shipment ${invoiceBody.shipmentId} = ${shipmentPaidAmount}`,
    );

    const activeExtraChargesForShipment = await db
      .select()
      .from(extraCharges)
      .where(
        and(
          eq(extraCharges.shipmentId, invoiceBody.shipmentId),
          eq(extraCharges.status, 'Pending'),
        ),
      );
    logger.info(
      `<initInvoiceCreationLogic> - active additional charges for shipment ${invoiceBody.shipmentId}:`,
      {
        activeExtraChargesForShipment,
      },
    );

    if (!invoiceBody.isRevision) {
      await updateActiveExtraCharges(invoiceBody.shipmentId, invoiceBody.invoiceId);
    }

    const priceDifference = roundToTwoDigitsAfterComma(
      invoiceBody.totalAmount - shipmentPaidAmount,
    );

    logger.info(
      `<initInvoiceCreationLogic> -price difference for shipment ${invoiceBody.shipmentId} = ${priceDifference}`,
    );
    logger.info(
      `<initInvoiceCreationLogic> - shipment transactions not added to invoice for shipment ${invoiceBody.shipmentId}`,
      { shipmentTransactionsNotAddedToInvoice },
    );

    if (shipmentTransactionsNotAddedToInvoice.length && !invoiceBody.isRevision) {
      await initTransactionsInTaiInvoice(shipmentTransactionsNotAddedToInvoice, invoiceBody);
    }

    const sumOfAllActiveExtraCharges = activeExtraChargesForShipment.reduce((accumulator, item) => {
      if (!item.additionalCharge) {
        return accumulator;
      }

      return accumulator + item?.additionalCharge;
    }, 0);

    if (activeExtraChargesForShipment.length && priceDifference <= sumOfAllActiveExtraCharges) {
      return;
    }

    if (
      invoiceBody.totalAmount > shipmentPaidAmount &&
      !invoiceBody.isRevision &&
      shipmentPaidAmount !== 0
    ) {
      logger.info('<initInvoiceCreationLogic> - init extra charge after invoice', {
        paidAmount: shipmentPaidAmount,
        invoiceAmount: invoiceBody.totalAmount,
        sumOfAllActiveExtraCharges,
      });
      await initExtraChargeAfterInvoiceLogic(
        invoiceBody,
        currentShipment[0] as Shipment,
        shipmentPaidAmount,
        sumOfAllActiveExtraCharges,
      );
      return;
    }
    if (!invoiceBody.isRevision) {
      await db
        .update(invoices)
        .set({ fullyPaidDate: new Date().toISOString() })
        .where(eq(invoices.invoiceId, invoiceBody.invoiceId));
    }
  } catch (error: any) {
    logger.error('<initInvoiceCreationLogic> - error while invoice creation', error);
  }
};

const initExtraChargeAfterInvoiceLogic = async (
  invoiceBody: TaiInvoice,
  currentShipment: Shipment,
  currentShipmentPaidAmount: number,
  sumOfAllActiveExtraCharges: number,
  createdBeforeMainPayment = false,
) => {
  const additionalCharge = roundToTwoDigitsAfterComma(
    invoiceBody.totalAmount - currentShipmentPaidAmount - sumOfAllActiveExtraCharges,
  );

  if (additionalCharge === 0 || additionalCharge < 1) {
    return;
  }

  const { getAuth0Token, getUserByStaffId } = authHelpers();

  await db
    .update(shipments)
    .set({ paymentStatus: shipmentStatuses.awaiting_payment })
    .where(eq(shipments.id, currentShipment[0].id));

  const tokenResponse = await getAuth0Token();
  const { access_token } = tokenResponse.data;
  const userResponse = await getUserByStaffId(currentShipment[0].staffId, access_token);

  const extraChargesBody = {
    shipmentId: invoiceBody.shipmentId,
    companyId: userResponse[0]?.user_metadata.customerId,
    staffId: userResponse[0]?.user_metadata.staffId,
    auth0UserId: userResponse[0]?.user_id,
    additionalCharge: additionalCharge,
    status: 'Pending',
    type: 'afterInvoice',
    invoiceId: invoiceBody.invoiceId,
    createdBeforeMainPayment,
  };

  const { insertId } = await db.insert(extraCharges).values(extraChargesBody);

  if (currentShipmentPaidAmount === 0) {
    return;
  }

  await sendEmailToCustomer(
    invoiceBody.shipmentId,
    currentShipment[0],
    additionalCharge,
    userResponse,
    insertId,
  );
  logger.info(`Send additional charge email to customer ${userResponse[0].email}`, {
    shipmentId: invoiceBody.shipmentId,
    currentShipment: currentShipment[0],
    additionalCharge,
    userResponse: userResponse[0],
    insertId,
  });
};

const saveInvoice = async (invoiceResponse: TaiInvoice) => {
  const invoicesBody = {
    invoiceId: invoiceResponse.invoiceId,
    shipmentId: invoiceResponse.shipmentId,
    companyId: invoiceResponse.payerOrganization.organizationId.toString(),
    totalAmount: invoiceResponse.totalAmount,
    totalAmountApplied: invoiceResponse.totalAmountApplied,
    invoiceNumber: invoiceResponse.invoiceNumber,
    paymentStatus: invoiceResponse.paymentStatus,
    paymentType: 'Credit Card',
    invoiceDate: invoiceResponse.invoiceDate,
    fullTaiInvoice: invoiceResponse,
    isCreatedFromTaiAfterSync: invoiceResponse.isCreatedFromTaiAfterSync,
  };

  await db.insert(invoices).values(invoicesBody);
};

const sendEmailToCustomer = async (
  shipmentId: number,
  currentShipment: any,
  additionalCharge: number,
  userResponse: any,
  extraChargeId: string,
) => {
  const { sendExtraChargeEmail } = sendEmailHelpers();

  const email = userResponse[0].email;

  const customerName = `${userResponse[0].user_metadata?.firstName} ${userResponse[0].user_metadata?.lastName}`;

  const additionalChargeSum = new Intl.NumberFormat('en-US', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(additionalCharge);

  const extraChargeBody: ExtraChargeEmailBody = {
    email,
    customerName,
    shipmentId: shipmentId.toString(),
    additionalCharge: additionalChargeSum,
    pickUpLocation: currentShipment.pickupLocation,
    dropOffLocation: currentShipment.dropOffLocation,
    paymentPageLink: `${process.env.NEXT_PUBLIC_API_ENDPOINT_URL}/dashboard/all-shipments/${shipmentId}?extraCharge=${extraChargeId}&type=afterInvoice`,
    isBeforeInvoicing: false,
  };

  await sendExtraChargeEmail(extraChargeBody);
  logger.info(`Additional charge email sent to ${email}`, { extraChargeBody });
};

async function updateShipment(shipmentId: number, invoiceId: number) {
  const { getTaiShipment } = taiApiHelpers();
  const shipmentDetails = await getTaiShipment(shipmentId);
  return await axios.post(
    `${process.env.NEXT_PUBLIC_API_ENDPOINT_URL}/api/v2/post/updateCustomerShipmentWebhook`,
    { ...shipmentDetails, invoiceId },
    { headers: { authorization: process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY } },
  );
}
const updateActiveExtraCharges = async (shipmentId: number, invoiceId: number) => {
  try {
    await db
      .update(extraCharges)
      .set({ invoiceId: invoiceId })
      .where(and(eq(extraCharges.shipmentId, shipmentId), eq(extraCharges.status, 'Pending')));
  } catch (error: any) {
    logger.error('Update active additional charges', error);
  }
};
const syncShipmentPaymentLineItems = async (shipmentId: number, companyId: number) => {
  const { getTaiShipmentInvoices } = taiApiHelpers();
  await deleteAllShipmentPriceLineItems(shipmentId);
  const taiInvoices = await getTaiShipmentInvoices(shipmentId);

  const lineItems = taiInvoices
    .map((invoice) => invoice.lineItems)
    .reduce((acc, lineItems) => {
      return acc.concat(lineItems);
    }, []);

  const values = lineItems.map((item) => {
    return {
      companyId,
      shipmentId,
      invoiceLineItemId: item.invoiceLineItemId,
      description: item.description,
      amount: item.amount,
    };
  });

  await db.insert(shipmentsPriceLineItems).values(values);
};
