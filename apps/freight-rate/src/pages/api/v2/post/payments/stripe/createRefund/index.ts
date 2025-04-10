import { apiHelpers } from '@/lib/apiHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { createStripePartialRefund } from '@/lib/api-helpers/stripe';
import { createRefundTransaction } from '@/lib/api-helpers/shipmentTransactions';
import { StripeTransactionStatuses } from '@/constants/stripe';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { amount, transaction, reason } = req.body;

    if (!amount || !transaction || !reason) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = apiHelpers();

    const userData = await authMiddleware(req, res);
    const isGodUser = userData?.isGodUser;

    if (!isGodUser || isGodUser !== 'true') {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const refund = await createStripePartialRefund(transaction.transactionId, amount, reason);
    console.log('🚀 ~ refund:', refund);

    await createRefundTransaction({
      shipmentTransaction: transaction,
      totalRefunded: refund.amount / 100,
      refundedTransactionId: refund.id,
      status: StripeTransactionStatuses.PendingRefund,
    });

    return res.status(200).json({
      success: true,
      refund,
    });
  } catch (error: any) {
    logger.error('Create stripe refund error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
