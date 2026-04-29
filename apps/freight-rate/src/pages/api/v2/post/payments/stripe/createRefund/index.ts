import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { createStripeDetailedRefund } from '@/lib/api-helpers/stripe';
import { createRefundTransaction } from '@/lib/api-helpers/shipmentTransactions';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { getInvoicesByShipmentId } from '@/lib/api-helpers/invoices';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { getTaiPaymentType } from '@/lib/apiPaymentHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { amount, transaction, reason } = req.body;

    if (!amount || !transaction || !reason) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();
    const { insertTaiInvoicePayment } = taiApiHelpers();

    const userData = await authMiddleware(req, res);
    const isGodUser = userData?.isGodUser;

    if (!isGodUser || isGodUser !== 'true') {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const shipmentId = transaction.shipmentId;

    const [shipmentInvoices, refund] = await Promise.all([
      getInvoicesByShipmentId(shipmentId),
      createStripeDetailedRefund(transaction.transactionId, amount, reason),
    ]);

    const refundAmount = roundToTwoDigitsAfterComma(refund.amount / 100);

    await createRefundTransaction({
      shipmentTransaction: transaction,
      totalRefunded: refundAmount,
      refundedTransactionId: transaction.transactionId,
      status: StripeTransactionStatuses.PendingRefund,
    });

    const activeShipmentMinusRevisionInvoice =
      shipmentInvoices?.find(
        (invoice) =>
          invoice.totalAmount < 0 &&
          invoice.totalAmount < invoice.totalAmountApplied &&
          invoice.invoiceNumber.includes('R'),
      ) || null;

    if (!activeShipmentMinusRevisionInvoice) {
      return res.status(200).json({
        success: true,
      });
    }

    if (activeShipmentMinusRevisionInvoice.totalAmount !== -refundAmount) {
      logger.warn(
        `<createStripeRefund> Refund amount with minus ${-refundAmount} does not match the active shipment minus revision invoice amount ${
          activeShipmentMinusRevisionInvoice.totalAmount
        }`,
      );
    }
    const paymentType = getTaiPaymentType(transaction.paymentMethod);

    await insertTaiInvoicePayment(
      transaction.companyId,
      activeShipmentMinusRevisionInvoice.invoiceId,
      -refundAmount,
      transaction.transactionDate,
      transaction.transactionId,
      paymentType,
    );

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('<createStripeRefund> error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
