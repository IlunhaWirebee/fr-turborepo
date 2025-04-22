import { NextApiRequest, NextApiResponse } from 'next';
import crypto from 'crypto';
import { extractTransferId } from '@/lib/dwollaApiHelpers';
import { db } from '@/server/db';
import { extraCharges, shipments, shipmentTransactions } from '@/server/db/schema';
import {
  DWOLLA_CANCELLED_STATUS,
  DWOLLA_FAILED_STATUS,
  DWOLLA_PROCESSED_STATUS,
  excludedStatuses,
} from '@/constants/dwolla';
import { and, eq, inArray, isNull, not, or } from 'drizzle-orm';
import { logger } from '@/lib/services/logsApiProvider';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { getShipmentByShipmentId, initExtraChargeLogic } from '@/lib/api-helpers/shipments';
import { syncTransactionsWithTaiInvoices } from '@/lib/apiPaymentHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const body: any = req.body;

    logger.info('Dwolla webhook body', body);

    const { topic, resourceId, _links } = body;

    const isValidSecret = isSignatureValue(
      JSON.stringify(body),
      req.headers['x-request-signature-sha-256'],
    );

    if (!isValidSecret) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    initDwollaWebhookLogic(topic, _links);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Dwolla webhook error', { error });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const isSignatureValue = (body, signature) => {
  return (
    signature ===
    crypto
      .createHmac('sha256', process.env.NEXT_PRIVATE_DWOLLA_WEBHOOK_SECRET || '')
      .update(body)
      .digest('hex')
  );
};
const initDwollaWebhookLogic = async (topic, _links) => {
  try {
    const customer_bank_transfer_completed = 'customer_bank_transfer_completed';
    const customer_transfer_completed = 'customer_transfer_completed';
    const customer_transfer_cancelled = 'customer_transfer_cancelled';
    const transfer_failed = 'transfer_failed';
    const customer_transfer_failed = 'customer_transfer_failed';
    const customer_bank_transfer_failed = 'customer_bank_transfer_failed';

    const failedTransactionStauses = [
      transfer_failed,
      customer_transfer_failed,
      customer_bank_transfer_failed,
      customer_transfer_cancelled,
    ];

    if (topic === customer_transfer_completed) {
      const transactionId = extractTransferId(_links.resource.href);

      const [currentTransaction, shipmentTransactionsUpdateRes] = await Promise.all([
        db
          .select()
          .from(shipmentTransactions)
          .where(eq(shipmentTransactions.transactionId, transactionId)),
        db
          .update(shipmentTransactions)
          .set({
            status: DWOLLA_PROCESSED_STATUS,
          })
          .where(
            and(
              eq(shipmentTransactions.transactionId, transactionId),
              not(eq(shipmentTransactions.status, DWOLLA_PROCESSED_STATUS)),
            ),
          ),
      ]);
      logger.info('Shipment transactions update response', shipmentTransactionsUpdateRes);
      const { rowsAffected } = shipmentTransactionsUpdateRes;
      if (rowsAffected === 0) {
        return;
      }
      const transaction = currentTransaction[0];
      await syncTransactionsWithTaiInvoices(transaction.shipmentId);
    }
    if (failedTransactionStauses.includes(topic)) {
      logger.flush();
      const transactionId = extractTransferId(_links.resource.href);
      const currentTransaction = await db
        .select()
        .from(shipmentTransactions)
        .where(eq(shipmentTransactions.transactionId, transactionId));

      if (!currentTransaction.length) {
        logger.warn('Transaction not found', { transactionId });
        return;
      }

      const { extraChargeId } = currentTransaction[0];
      const shipmentId = currentTransaction[0].shipmentId;
      const status =
        topic === customer_transfer_cancelled ? DWOLLA_CANCELLED_STATUS : DWOLLA_FAILED_STATUS;
      const [shipmentTransactionsUpdateRes] = await Promise.all([
        db
          .update(shipmentTransactions)
          .set({
            status: status,
          })
          .where(
            and(
              eq(shipmentTransactions.transactionId, transactionId),
              not(eq(shipmentTransactions.status, status)),
            ),
          ),
        db
          .update(shipments)
          .set({ paymentStatus: shipmentPaymentStatuses.awaiting_payment })
          .where(eq(shipments.shipmentId, shipmentId as number)),
      ]);

      const { rowsAffected } = shipmentTransactionsUpdateRes;
      logger.info(`shipmentId: ${shipmentId}; initDwollaWebhookLogic - rowsAffected`, rowsAffected);
      logger.flush();

      if (rowsAffected === 0) {
        return;
      }

      if (!extraChargeId) {
        // if it first transaction of shipment
        // we need to check and init additional charge for shipment
        await checkAndInitAdditionalCharge(shipmentId as number);
        return;
      }
      await db
        .update(extraCharges)
        .set({
          status: shipmentPaymentStatuses.pending,
        })
        .where(and(eq(extraCharges.id, extraChargeId)));
    }
  } catch (error: any) {
    logger.error('initDwollaWebhookLogic error', error);
  }
};

const checkAndInitAdditionalCharge = async (shipmentId: number) => {
  logger.info('checkAndInitAdditionalCharge', { shipmentId });
  const { getTaiShipment } = taiApiHelpers();
  const shipmentTransactionsArray = await db
    .select()
    .from(shipmentTransactions)
    .where(
      and(
        eq(shipmentTransactions.shipmentId, shipmentId),
        eq(shipmentTransactions.isAddedToTaiInvoice, false),
        or(
          isNull(shipmentTransactions.status),
          not(inArray(shipmentTransactions.status, excludedStatuses)),
        ),
      ),
    );
  logger.info('checkAndInitAdditionalCharge shipmentTransactionsArray', {
    shipmentTransactionsArray: shipmentTransactionsArray,
  });

  const shipmentPaidAmount = roundToTwoDigitsAfterComma(
    shipmentTransactionsArray.reduce((accumulator, item) => {
      if (item.totalRefunded) {
        return accumulator;
      }
      return accumulator + item.totalAmount;
    }, 0),
  );

  logger.info('checkAndInitAdditionalCharge shipmentPaidAmount', { shipmentPaidAmount });

  if (shipmentPaidAmount) {
    return;
  }
  const currentShipment = await getShipmentByShipmentId(shipmentId);

  if (!currentShipment) {
    return;
  }

  const taiShipment = await getTaiShipment(shipmentId);
  await db
    .update(shipments)
    .set({ paidAmount: 0, priceTotal: null })
    .where(eq(shipments.id, currentShipment.id));

  await initExtraChargeLogic(taiShipment, currentShipment, 0, false);
};
