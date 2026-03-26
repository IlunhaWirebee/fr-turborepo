import {
  getShipmentPaymentStatusFromTransactions,
  getShipmentWithExtraChargesAndTransactionsAndLineItemsByShipmentId,
  runInvoicesAndPaymentsSync,
} from '@/lib/api-helpers/shipments';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { PAYMENT_CANCELLED_STATUS, PAYMENT_FAILED_STATUS } from '@/constants/dwolla';
import { authHelpers } from '@/lib/authHelpers';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { randomUUID } from 'crypto';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  try {
    const syncRunId = randomUUID();
    const { authMiddleware } = authHelpers();

    await authMiddleware(req, res);

    const { shipmentId } = req.query;
    const parsedShipmentId = parseInt(shipmentId as string);

    await runInvoicesAndPaymentsSync(parsedShipmentId, false, {
      syncRunId,
      source: 'get_shipment_payments_details',
    });

    const updatedShipment =
      await getShipmentWithExtraChargesAndTransactionsAndLineItemsByShipmentId(parsedShipmentId);

    const priceLineItems = updatedShipment?.priceLineItems;

    const shipmentPaymentStatus = updatedShipment.paymentStatus
      ? updatedShipment.paymentStatus
      : getShipmentPaymentStatusFromTransactions(updatedShipment);

    const paidAmount = updatedShipment.transactions.reduce((acc: number, transaction: any) => {
      if (
        transaction.status === PAYMENT_CANCELLED_STATUS ||
        transaction.status === PAYMENT_FAILED_STATUS
      ) {
        return acc;
      }
      return roundToTwoDigitsAfterComma(acc + transaction.totalAmount);
    }, 0);

    const firstPaidAmount = getFirstPaidAmount(updatedShipment.transactions);

    if (!priceLineItems.length) {
      return res.status(200).json({
        success: true,
        paymentDetails: {
          extraCharges: updatedShipment.extraCharges,
          transactions: updatedShipment.transactions,
          paymentStatus: shipmentPaymentStatus,
          paidAmount,
          totalSell: updatedShipment.totalSell,
          firstPaidAmount,
          priceLineItems: [],
        },
      });
    }

    priceLineItems.sort((a, b) => {
      const firstAmount = a.amount === null ? 0 : a.amount;
      const secondAmount = b.amount === null ? 0 : b.amount;
      return secondAmount - firstAmount;
    });

    return res.status(200).json({
      success: true,
      paymentDetails: {
        extraCharges: updatedShipment.extraCharges,
        transactions: updatedShipment.transactions,
        paymentStatus: shipmentPaymentStatus,
        paidAmount,
        totalSell: updatedShipment.totalSell,
        firstPaidAmount,
        priceLineItems,
      },
    });
  } catch (error: any) {
    logger.error('Get shipment payment details error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const getFirstPaidAmount = (transactions: Array<any>): number => {
  if (!transactions.length) {
    return 0;
  }
  const earliestTransaction = transactions.reduce(function (pre, cur) {
    return Date.parse(pre.createdAt) > Date.parse(cur.createdAt) ? cur : pre;
  });
  if (
    earliestTransaction.status === PAYMENT_CANCELLED_STATUS ||
    earliestTransaction.status === PAYMENT_FAILED_STATUS
  ) {
    return 0;
  }

  return earliestTransaction.totalAmount;
};
