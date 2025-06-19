import { NextApiRequest, NextApiResponse } from 'next';
import stripeInstance from 'stripe';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { logger } from '@/lib/services/logsApiProvider';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { syncTransactionsWithTaiInvoices } from '@/lib/apiPaymentHelpers';
import {
  getShipmentTransactionByTransactionId,
  updateShipmentTransactionById,
} from '@/lib/api-helpers/shipmentTransactions';
import { getExtraChargesByShipmentId } from '@/lib/api-helpers/extraCharges';
import { updateShipmentPaymentStatusByShipmentId } from '@/lib/api-helpers/shipments';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const stripeEventName = 'payment_intent.succeeded';

  const payload = req.body;

  if (payload.type !== stripeEventName) {
    return res.status(200).json({
      success: false,
    });
  }

  logger.info('Stripe succeeded payment webhook payload', payload);

  handleSucceededPaymentWebhook(payload);

  return res.status(200).json({
    success: true,
  });
};

const handleSucceededPaymentWebhook = async (payload: any) => {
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

    const chargeId = data.object?.latest_charge;

    // wait for 10 seconds to make sure the transaction is saved in the database
    await new Promise((resolve) => setTimeout(resolve, 10_000));

    const shipmentTransaction = await getShipmentTransactionByTransactionId(chargeId);

    if (!shipmentTransaction) {
      logger.warn(
        `<handleSucceededPaymentWebhook> transaction ${chargeId} not found in shipmentTransactions table`,
      );
      return;
    }

    await updateShipmentTransactionById({
      internalTransactionId: shipmentTransaction.id,
      values: {
        status: StripeTransactionStatuses.Paid,
      },
    });

    const shipmentId = shipmentTransaction.shipmentId as number;
    const shipmentExtraCharges = await getExtraChargesByShipmentId(shipmentId);

    if (!shipmentExtraCharges || !shipmentExtraCharges.length) {
      logger.warn(`<handleSucceededPaymentWebhook> shipment ${shipmentId} has no extra charges`);

      await updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentPaymentStatuses.paid,
      });
      return;
    }

    const unpaidExtraCharges = shipmentExtraCharges.filter((charge) => charge.status !== 'Paid');

    logger.info(
      `<handleSucceededPaymentWebhook> stripe succeeded payment webhook shipment ${shipmentId}. Unpaid extra charges`,
      {
        unpaidExtraCharges,
      },
    );

    if (!unpaidExtraCharges.length) {
      await updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentPaymentStatuses.paid,
      });
    }
    // @TODO change extra charges status to paid

    await syncTransactionsWithTaiInvoices(shipmentId);
  } catch (error: any) {
    logger.error('<handleSucceededPaymentWebhook> stripe succeeded payment webhook error', error);
  }
};
