import { NextApiRequest, NextApiResponse } from 'next';
import stripeInstance from 'stripe';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { logger } from '@/lib/services/logsApiProvider';
import { updateShipmentPaymentStatusByShipmentId } from '@/lib/api-helpers/shipments';
import {
  createRefundTransaction,
  getActiveNotRefundedShipmentTransactionByTransactionId,
  getAllShipmentTransactionsByShipmentId,
  getRefundedTransactionByTransactionId,
  updateShipmentTransactionById,
} from '@/lib/api-helpers/shipmentTransactions';
import { StripeTransactionStatuses } from '@/constants/stripe';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const stripeRefundEventName = 'charge.refunded';

  const payload = req.body;

  if (payload.type !== stripeRefundEventName) {
    return res.status(200).json({
      success: false,
    });
  }

  logger.info('Stripe refund webhook payload', payload);

  handleStripeRefundWebhook(payload);

  return res.status(200).json({
    success: true,
  });
};

const handleStripeRefundWebhook = async (payload: any) => {
  try {
    const stripe = new stripeInstance(process.env.NEXT_PRIVATE_STRIPE_SECRET_KEY || '', {});
    const endpointSecret = process.env.NEXT_PRIVATE_STRIPE_WEBHOOK_SECRET_KEY || '';

    const payloadString = JSON.stringify(payload, null, 2);
    const secret = endpointSecret;
    const header = stripe.webhooks.generateTestHeaderString({
      payload: payloadString,
      secret,
    });

    const { data }: { data: any } = stripe.webhooks.constructEvent(payloadString, header, secret);

    const refundedTransactionId = data.object?.id;
    const totalRefunded = data.object?.amount_refunded / 100;

    const mainShipmentTransaction = await getActiveNotRefundedShipmentTransactionByTransactionId(
      refundedTransactionId,
    );

    if (!mainShipmentTransaction) {
      logger.warn(
        `<handleStripeRefundWebhook> - Refunded transaction ${refundedTransactionId} not found in shipmentTransactions table`,
      );
      return;
    }

    logger.info('<handleStripeRefundWebhook> mainShipmentTransaction', mainShipmentTransaction);

    const currentRefundedTransaction = await getRefundedTransactionByTransactionId(
      refundedTransactionId,
    );

    if (currentRefundedTransaction) {
      logger.warn(
        `<handleStripeRefundWebhook> Refunded transaction ${currentRefundedTransaction.id} - update status to refunded`,
      );
      await updateShipmentTransactionById({
        internalTransactionId: currentRefundedTransaction.id,
        values: {
          status: StripeTransactionStatuses.Refunded,
          totalRefunded,
        },
      });

      return;
    }

    const shipmentId = mainShipmentTransaction.shipmentId;

    await createRefundTransaction({
      shipmentTransaction: mainShipmentTransaction,
      totalRefunded,
      refundedTransactionId,
    });

    if (totalRefunded < mainShipmentTransaction.totalAmount) {
      logger.info(
        `<handleStripeRefundWebhook> - Init partially refund logic for shipment ${shipmentId}`,
      );

      await updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentPaymentStatuses.partially_refunded,
      });
      return;
    }

    const shipmentTransactionsArray = await getAllShipmentTransactionsByShipmentId({ shipmentId });

    const paidSum = shipmentTransactionsArray.reduce(
      (acc: number, transaction: any) => acc + transaction.totalAmount || 0,
      0,
    );
    const refundedSum = shipmentTransactionsArray.reduce(
      (acc: number, transaction: any) => acc + transaction.totalRefunded || 0,
      0,
    );

    const paidBalance = paidSum - refundedSum;

    logger.info('<handleStripeRefundWebhook> - Stripe paidBalance:', { paidBalance });

    if (paidBalance === 0) {
      await updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentPaymentStatuses.refunded,
      });
    }
  } catch (error: any) {
    logger.error('<handleStripeRefundWebhook> - Stripe refund error', error);
  }
};
