import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { Invoice, invoices } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

import { TaiInvoice } from '@/@types/Shipments';
import { initTransactionsInTaiInvoice } from '@/lib/apiPaymentHelpers';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import {
  getShipmentByShipmentId,
  getShipmentPaidAmountFromTransactions,
} from '@/lib/api-helpers/shipments';
import {
  getActiveExtraChargesByShipmentId,
  setInvoiceIdToActiveExtraCharges,
} from '@/lib/api-helpers/extraCharges';
import {
  initExtraChargeAfterInvoiceLogic,
  saveInvoice,
  setInvoiceAsFullyPaid,
  syncShipmentPaymentLineItems,
  updateInternalShipment,
} from '@/lib/api-helpers/invoices/invoiceWebhook';
import {
  getAllShipmentTransactionsByShipmentId,
  getAllShipmentTransactionsNotAddedToInvoiceByShipmentId,
} from '@/lib/api-helpers/shipmentTransactions';

/**
 *
 * @param shipmentId number
 * @description Get all invoices by shipment id
 * @returns
 */
export const getInvoicesByShipmentId = async (
  shipmentId: number,
): Promise<Invoice[] | undefined> => {
  try {
    return db.query.invoices.findMany({
      where: eq(invoices.shipmentId, shipmentId),
    });
  } catch (error) {
    logger.error(`<getInvoicesByShipmentId> shipment id - ${shipmentId} error`, error);
    return;
  }
};

/**
 * @description create invoice in freight rate from tai
 * @param invoiceBody TaiInvoice
 * @returns Promise<any>
 */
export const initInvoiceCreationLogic = async (invoiceBody: TaiInvoice): Promise<any> => {
  try {
    const currentShipment = await getShipmentByShipmentId(invoiceBody.shipmentId);

    if (!currentShipment) {
      logger.info(
        `<initInvoiceCreationLogic> - shipment not found in FR, shipment id ${invoiceBody.shipmentId}`,
      );
      return;
    }

    if (invoiceBody.isRevision) {
      await updateInternalShipment(invoiceBody.shipmentId, invoiceBody.invoiceId);
    }

    await saveInvoice(invoiceBody);
    syncShipmentPaymentLineItems(
      invoiceBody.shipmentId,
      invoiceBody.payerOrganization.organizationId,
    );

    const [shipmentTransactionsNotAddedToInvoice, allShipmentTransactions] = await Promise.all([
      getAllShipmentTransactionsNotAddedToInvoiceByShipmentId({
        shipmentId: invoiceBody.shipmentId,
      }),
      getAllShipmentTransactionsByShipmentId({ shipmentId: invoiceBody.shipmentId }),
    ]);

    if (!currentShipment.companyId) {
      logger.warn(
        `<initInvoiceCreationLogic> - shipment not found in FR, shipment id ${invoiceBody.shipmentId}`,
      );
      return;
    }

    const shipmentPaidAmount = getShipmentPaidAmountFromTransactions(allShipmentTransactions);
    logger.info(
      `<initInvoiceCreationLogic> - shipment paid amount for shipment ${invoiceBody.shipmentId} = ${shipmentPaidAmount}`,
    );

    const activeExtraChargesForShipment = await getActiveExtraChargesByShipmentId(
      invoiceBody.shipmentId,
    );

    logger.info(
      `<initInvoiceCreationLogic> - active additional charges for shipment ${invoiceBody.shipmentId}:`,
      {
        activeExtraChargesForShipment,
      },
    );

    if (!invoiceBody.isRevision) {
      await setInvoiceIdToActiveExtraCharges(invoiceBody.shipmentId, invoiceBody.invoiceId);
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
        currentShipment,
        shipmentPaidAmount,
        sumOfAllActiveExtraCharges,
      );
      return;
    }
    if (!invoiceBody.isRevision) {
      await setInvoiceAsFullyPaid(invoiceBody.invoiceId);
    }
  } catch (error: any) {
    logger.error('<initInvoiceCreationLogic> - error while invoice creation', error);
  }
};
