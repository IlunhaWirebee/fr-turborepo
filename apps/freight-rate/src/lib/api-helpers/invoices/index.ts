import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { Invoice, invoices } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';

import { TaiInvoice } from '@/@types/Shipments';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import {
  getShipmentByShipmentId,
  getShipmentPaidAmountFromTransactions,
  runInvoicesAndPaymentsSync,
} from '@/lib/api-helpers/shipments';
import { type TaiSyncLogContext } from '@/lib/apiPaymentHelpers';
import {
  getActiveExtraChargesByShipmentId,
  setInvoiceIdToActiveExtraCharges,
} from '@/lib/api-helpers/extraCharges';
import {
  initExtraChargeAfterInvoiceLogic,
  saveInvoice,
  setInvoiceAsFullyPaid,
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
 * @description Get invoice by invoice id
 * @param invoiceId number
 * @returns Invoice | undefined
 */
export const getInvoiceByInvoiceId = async (invoiceId: number): Promise<Invoice | undefined> => {
  try {
    return await db.query.invoices.findFirst({
      where: eq(invoices.invoiceId, invoiceId),
    });
  } catch (error) {
    logger.error(`<getInvoiceByInvoiceId> invoice id - ${invoiceId} error`, error);
  }
};

/**
 * @description Get all invoices by company id
 * @param companyId string
 * @returns Invoice[] | undefined
 */
export const getInvoicesWithAllDocumentsByCompanyId = async (
  companyId: string,
): Promise<any | undefined> => {
  try {
    return await db.query.invoices.findMany({
      with: {
        invoiceDocument: {
          columns: {
            attachmentType: true,
            attachmentUrl: true,
          },
        },
      },
      where: and(eq(invoices.companyId, companyId)),
    });
  } catch (error) {
    logger.error('<getInvoicesWithAllDocumentsByCompanyId> error', error);
  }
};

/**
 * @description create invoice in freight rate from tai and make all necessary updates
 * @param invoiceBody TaiInvoice
 * @returns Promise<any>
 */
export const initInvoiceCreationLogic = async (
  invoiceBody: TaiInvoice,
  syncContext: TaiSyncLogContext = {},
): Promise<any> => {
  const startedAt = Date.now();

  try {
    logger.info('<initInvoiceCreationLogic> - started', {
      shipmentId: invoiceBody.shipmentId,
      invoiceId: invoiceBody.invoiceId,
      isRevision: invoiceBody.isRevision,
      syncRunId: syncContext.syncRunId || 'not_provided',
      source: syncContext.source || 'unknown',
    });

    const currentShipment = await getShipmentByShipmentId(invoiceBody.shipmentId);

    if (!currentShipment) {
      logger.info(
        `<initInvoiceCreationLogic> - shipment not found in FR, shipment id ${invoiceBody.shipmentId}`,
      );
      return;
    }

    await updateInternalShipment(invoiceBody.shipmentId, invoiceBody.invoiceId);

    await saveInvoice(invoiceBody);

    await runInvoicesAndPaymentsSync(invoiceBody.shipmentId, true, {
      syncRunId: syncContext.syncRunId,
      source: `${syncContext.source || 'unknown'}:initInvoiceCreationLogic`,
    });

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

    logger.info('<initInvoiceCreationLogic> - finished', {
      shipmentId: invoiceBody.shipmentId,
      invoiceId: invoiceBody.invoiceId,
      isRevision: invoiceBody.isRevision,
      syncRunId: syncContext.syncRunId || 'not_provided',
      source: syncContext.source || 'unknown',
      durationMs: Date.now() - startedAt,
    });
  } catch (error: any) {
    logger.error('<initInvoiceCreationLogic> - error while invoice creation', {
      shipmentId: invoiceBody.shipmentId,
      invoiceId: invoiceBody.invoiceId,
      syncRunId: syncContext.syncRunId || 'not_provided',
      source: syncContext.source || 'unknown',
      durationMs: Date.now() - startedAt,
      error,
    });
  }
};
