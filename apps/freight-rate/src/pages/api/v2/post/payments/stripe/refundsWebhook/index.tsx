import { db } from '@/server/db';
import { shipmentTransactions } from '@/server/db/schema';
import { NextApiRequest, NextApiResponse } from 'next';
import { and, eq } from 'drizzle-orm';
import stripeInstance from 'stripe';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { logger } from '@/lib/services/logsApiProvider';
import { updateShipmentPaymentStatusByShipmentId } from '@/lib/api-helpers/shipments';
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

    const shipmentTransaction = await db.query.shipmentTransactions.findFirst({
      where: eq(shipmentTransactions.transactionId, refundedTransactionId),
    });

    if (!shipmentTransaction) {
      logger.warn(
        `Refunded transaction ${refundedTransactionId} not found in shipmentTransactions table`,
      );
      return;
    }

    logger.info('Stripe refund shipmentTransaction', shipmentTransaction);

    const shipmentId = shipmentTransaction.shipmentId as number;

    // insert a new transaction with the refunded amount
    const { insertId } = await db.insert(shipmentTransactions).values({
      companyId: shipmentTransaction.companyId,
      shipmentId: shipmentTransaction.shipmentId,
      stripeCustomerId: shipmentTransaction.stripeCustomerId,
      method: shipmentTransaction.method,
      status: StripeTransactionStatuses.Refunded,
      lastFour: shipmentTransaction.lastFour,
      cardType: shipmentTransaction.cardType,
      expMonth: shipmentTransaction.expMonth,
      expYear: shipmentTransaction.expYear,
      bankAccountType: shipmentTransaction.bankAccountType,
      bankAccountLast4: shipmentTransaction.bankAccountLast4,
      bankAccountName: shipmentTransaction.bankAccountName,
      totalAmount: 0,
      totalRefunded: totalRefunded,
      transactionId: refundedTransactionId,
      transactionDate: new Date().toISOString(),
    });

    await db
      .update(shipmentTransactions)
      .set({
        refundedTransactionInternalId: insertId,
      })
      .where(eq(shipmentTransactions.id, shipmentTransaction.id));

    if (totalRefunded < shipmentTransaction.totalAmount) {
      logger.info(`Init partially refund logic for shipment ${shipmentId}`);

      await updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentPaymentStatuses.partially_refunded,
      });
      return;
    }

    const shipmentTransactionsArray = await db
      .select()
      .from(shipmentTransactions)
      .where(and(eq(shipmentTransactions.shipmentId, shipmentId)));

    const paidSum = shipmentTransactionsArray.reduce(
      (acc: number, transaction: any) => acc + transaction.totalAmount || 0,
      0,
    );
    const refundedSum = shipmentTransactionsArray.reduce(
      (acc: number, transaction: any) => acc + transaction.totalRefunded || 0,
      0,
    );

    const paidBalance = paidSum - refundedSum;

    logger.info('Stripe paidBalance', { paidBalance });

    if (paidBalance === 0) {
      await updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentPaymentStatuses.refunded,
      });
    }
  } catch (error: any) {
    logger.error('Stripe refund error', error);
  }
};
