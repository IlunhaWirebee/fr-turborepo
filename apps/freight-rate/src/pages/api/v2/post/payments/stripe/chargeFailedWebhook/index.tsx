import { NextApiRequest, NextApiResponse } from 'next';
import stripeInstance from 'stripe';
import { logger } from '@/lib/services/logsApiProvider';
import { StripeTransactionStatuses } from '@/constants/stripe';
import {
  getShipmentTransactionByTransactionId,
  updateShipmentTransactionById,
} from '@/lib/api-helpers/shipmentTransactions';
import {
  createExtraChargeForFailedTransaction,
  getExtraChargesByShipmentId,
  updateExtraChargeStatus,
} from '@/lib/api-helpers/extraCharges';
import {
  afterInvoiceStatuses,
  getShipmentByShipmentId,
  updateShipmentPaymentStatusByShipmentId,
} from '@/lib/api-helpers/shipments';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const stripeEventName = 'charge.failed';

  const payload = req.body;

  if (payload.type !== stripeEventName) {
    return res.status(200).json({
      success: false,
    });
  }

  logger.info('Stripe failed payment webhook payload', payload);

  handleFailedPaymentWebhook(payload);

  return res.status(200).json({
    success: true,
  });
};

const handleFailedPaymentWebhook = async (payload: any) => {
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

    const chargeId = data.object?.id;
    const chargeAmount = data.object?.amount / 100;

    // wait for 15 seconds to make sure the transaction is saved in the fr database
    await new Promise((resolve) => setTimeout(resolve, 15_000));

    // define whether the transaction is main or extra charge
    const shipmentTransaction = await getShipmentTransactionByTransactionId(chargeId);

    if (!shipmentTransaction) {
      logger.warn(
        `<handleFailedPaymentWebhook> transaction ${chargeId} not found in shipmentTransactions table`,
      );
      return;
    }

    // update transaction status to failed
    await updateShipmentTransactionById({
      internalTransactionId: shipmentTransaction.id,
      values: {
        status: StripeTransactionStatuses.Failed,
      },
    });

    const shipmentId = shipmentTransaction.shipmentId as number;
    const shipmentExtraCharges = await getExtraChargesByShipmentId(shipmentId);

    await updateShipmentPaymentStatusByShipmentId({
      shipmentId,
      paymentStatus: shipmentPaymentStatuses.awaiting_payment,
    });

    if (!shipmentExtraCharges || !shipmentExtraCharges.length) {
      logger.warn(`<handleFailedPaymentWebhook> shipment ${shipmentId} has no extra charges`);

      const shipment = await getShipmentByShipmentId(shipmentId);

      if (!shipment?.status) {
        return;
      }
      const extraChargeType = afterInvoiceStatuses.includes(shipment.status)
        ? 'afterInvoice'
        : 'beforeInvoice';

      await createExtraChargeForFailedTransaction({
        shipmentId,
        companyId: shipmentTransaction.companyId,
        additionalCharge: chargeAmount,
        type: extraChargeType,
      });
      return;
    }

    // if the transaction is extra charge, change extra charge status to 'Pending'

    const currentExtraCharge = shipmentExtraCharges.find(
      (charge) => charge.additionalCharge === chargeAmount,
    );

    if (!currentExtraCharge) {
      logger.warn(
        `<handleFailedPaymentWebhook> extra charge ${chargeAmount} not found in shipment ${shipmentId}`,
      );
      return;
    }

    logger.info(
      `<handleFailedPaymentWebhook> update extra charge status to 'Pending'. Shipment ${shipmentId}. Extra charge id ${currentExtraCharge}`,
    );
    await updateExtraChargeStatus(currentExtraCharge.id, 'Pending');
  } catch (error: any) {
    logger.error('<handleFailedPaymentWebhook> error', error);
  }
};
