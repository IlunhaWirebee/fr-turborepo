import { ExtraChargeEmailBody } from '@/@types/EmailTemplates';
import { ShipmentExtraChargeTypes, ShipmentPaymentStatuses, TaiInvoice } from '@/@types/Shipments';
import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { authHelpers } from '@/lib/authHelpers';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import {
  deleteAllShipmentPriceLineItems,
  updateShipmentPaymentStatusByShipmentId,
} from '@/lib/api-helpers/shipments';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { db } from '@/server/db';
import { extraCharges, invoices, Shipment, shipmentsPriceLineItems } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/services/logsApiProvider';
import { initInternalShipmentUpdate } from '@/lib/api-helpers/shipments/updateShipmentTaiWebhook';

/**
 *
 * @param invoiceBody
 * @param currentShipment
 * @param currentShipmentPaidAmount
 * @param sumOfAllActiveExtraCharges
 * @param createdBeforeMainPayment
 * @returns Promise<void>
 * @description This function is used to initialize the extra charge after invoice logic.
 * It will check if the additional charge is greater than 0 and if so, it will create an extra charge
 * and send an email to the customer.
 * It will also update the shipment payment status to awaiting_payment.
 */
export const initExtraChargeAfterInvoiceLogic = async (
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

  const { shipmentId, staffId } = currentShipment;

  await updateShipmentPaymentStatusByShipmentId({
    shipmentId,
    paymentStatus: shipmentStatuses.awaiting_payment,
  });

  const tokenResponse = await getAuth0Token();
  const { access_token } = tokenResponse.data;
  const userResponse = await getUserByStaffId(parseInt(staffId), access_token);
  const { customerId } = userResponse[0]?.user_metadata;
  const { user_id } = userResponse[0];

  const extraChargesBody = {
    shipmentId: invoiceBody.shipmentId,
    companyId: customerId,
    staffId,
    auth0UserId: user_id,
    additionalCharge: additionalCharge,
    status: ShipmentPaymentStatuses.PENDING,
    type: ShipmentExtraChargeTypes.AFTER_INVOICE,
    invoiceId: invoiceBody.invoiceId,
    createdBeforeMainPayment,
  };

  const { insertId } = await db.insert(extraCharges).values(extraChargesBody);

  if (currentShipmentPaidAmount === 0) {
    return;
  }

  await sendEmailToCustomer(
    invoiceBody.shipmentId,
    currentShipment,
    additionalCharge,
    userResponse,
    insertId,
  );
  logger.info(`Send additional charge email to customer ${userResponse[0].email}`, {
    shipmentId: invoiceBody.shipmentId,
    currentShipment: currentShipment,
    additionalCharge,
    userResponse: userResponse[0],
    insertId,
  });
};

/**
 * @param invoiceResponse
 * @description This function is used to save the invoice to the database.
 * It will check if the invoice already exists in the database.
 * If it does, it will update the invoice. If it doesn't, it will create a new invoice.
 * @returns Promise<void>
 */
export const saveInvoice = async (invoiceResponse: TaiInvoice) => {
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
    isCreatedFromTaiAfterSync: false,
  };

  await db.insert(invoices).values(invoicesBody);
};

/**
 * @description This function is used to create an extra charge for a failed transaction.
 * It will check if the extra charge already exists in the database.
 * If it does, it will update the extra charge. If it doesn't, it will create a new extra charge.
 * @param shipmentId number
 * @param currentShipment Shipment
 * @param additionalCharge number
 * @param userResponse any
 * @param extraChargeId string
 * @returns Promise<void>
 */
export const sendEmailToCustomer = async (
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

/**
 * @description This function is used to update the shipment from the TAI webhook.
 * It will check if the shipment already exists in the database.
 * If it does, it will update the shipment. If it doesn't, it will create a new shipment.
 * @param shipmentBody TaiShipmentResponse
 * @returns Promise<void>
 */
export async function updateInternalShipment(shipmentId: number, invoiceId?: number) {
  const { getTaiShipment } = taiApiHelpers();
  const shipmentDetails = await getTaiShipment(shipmentId);
  return await initInternalShipmentUpdate({ ...shipmentDetails, invoiceId });
}

/**
 * @description This function is used to sync the shipment payment line items.
 * It will check if the shipment already exists in the database.
 * If it does, it will update the shipment. If it doesn't, it will create a new shipment.
 * @param shipmentId number
 * @param companyId number
 * @returns Promise<void>
 */
export const syncShipmentPaymentLineItemsFromInvoicesByShipmentId = async (
  shipmentId: number,
  companyId: number,
) => {
  try {
    const { getTaiShipmentInvoices } = taiApiHelpers();
    await deleteAllShipmentPriceLineItems(shipmentId);
    const taiInvoices = await getTaiShipmentInvoices(shipmentId);

    const lineItems = taiInvoices
      .map((invoice) => invoice.lineItems)
      .reduce((acc, lineItems) => {
        return acc.concat(lineItems);
      }, []);

    if (!lineItems.length) {
      return;
    }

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
  } catch (error) {
    logger.error(`<syncShipmentPaymentLineItemsByShipmentId> ${shipmentId} error`, error);
  }
};
/**
 * @description This function is used to sync the shipment payment line items.
 * @param shipmentId number
 * @param companyId number
 * @param taiInvoices TaiInvoice[]
 * @description This function is used to sync the shipment payment line items.
 * @returns Promise<void>
 */
export const syncShipmentPaymentLineItemsWithTaiInvoices = async ({
  shipmentId,
  companyId,
  taiInvoices,
}: {
  shipmentId: number;
  companyId: number;
  taiInvoices: TaiInvoice[];
}) => {
  try {
    await deleteAllShipmentPriceLineItems(shipmentId);

    const lineItems = taiInvoices
      .map((invoice) => invoice.lineItems)
      .reduce((acc, lineItems) => {
        return acc.concat(lineItems);
      }, []);

    if (!lineItems.length) {
      logger.info('No line items found for the shipment', { shipmentId });
      return;
    }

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
  } catch (error) {
    logger.error(`<syncShipmentPaymentLineItemsWithTaiInvoices> ${shipmentId} error`, error);
  }
};

/**
 * @description This function is used to set the invoice as fully paid.
 * It will check if the invoice already exists in the database.
 * If it does, it will update the invoice. If it doesn't, it will create a new invoice.
 * @param invoiceId number
 * @returns Promise<void>
 */
export const setInvoiceAsFullyPaid = async (invoiceId: number) => {
  try {
    await db
      .update(invoices)
      .set({ fullyPaidDate: new Date().toISOString() })
      .where(eq(invoices.invoiceId, invoiceId));
  } catch (error) {
    logger.error(`<setInvoiceAsFullyPaid> invoice id - ${invoiceId} error`, error);
  }
};
