import { TaiInvoice } from '@/@types/Shipments';
import { initTransactionsInTaiInvoice } from '@/lib/apiPaymentHelpers';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import {
  getShipmentByShipmentId,
  getShipmentPaidAmountFromTransactions,
} from '@/lib/api-helpers/shipments';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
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
} from '@/lib/api-helpers/invoices/updateInvoiceWebhook';
import {
  getAllShipmentTransactionsByShipmentId,
  getAllShipmentTransactionsNotAddedToInvoiceByShipmentId,
} from '@/lib/api-helpers/shipmentTransactions';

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
