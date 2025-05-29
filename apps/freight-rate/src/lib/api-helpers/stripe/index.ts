import { StripeCustomerCreation } from '@/@types/Payments';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import stripeInstance from 'stripe';

const stripe = new stripeInstance(process.env.NEXT_PRIVATE_STRIPE_SECRET_KEY || '', {});

export async function createStripeCustomer(body: StripeCustomerCreation) {
  return await stripe.customers.create(body);
}
export async function createStripeSetupIntent(stripeCustomerId: string) {
  const body = stripeCustomerId ? { customer: stripeCustomerId } : {};
  return await stripe.setupIntents.create({
    payment_method_types: ['card', 'us_bank_account'],
    payment_method_options: {
      us_bank_account: {
        verification_method: 'instant',
      },
    },

    ...body,
  });
}
export async function createStripePaymentIntent(
  amount: number,
  paymentMethodId: string,
  stripeCustomerId: string,
  withManualCapture = false,
  shipmentId?: number,
) {
  const description = shipmentId ? { description: `Shipment ${shipmentId}` } : {};
  return await stripe.paymentIntents.create({
    amount: amount,
    currency: 'usd',
    confirm: true,
    customer: stripeCustomerId,
    payment_method: paymentMethodId,
    capture_method: withManualCapture ? 'manual' : 'automatic_async',
    automatic_payment_methods: {
      enabled: true,
      allow_redirects: 'never',
    },
    ...description,
  });
}
export async function updatePaymentIntentDescription(paymentIntentId: string, description: string) {
  return await stripe.paymentIntents.update(paymentIntentId, {
    description,
  });
}

export async function captureStripePaymentIntent(paymentIntentId: string) {
  return await stripe.paymentIntents.capture(paymentIntentId);
}
export async function cancelStripePaymentIntent(paymentIntentId: string) {
  return await stripe.paymentIntents.cancel(paymentIntentId);
}
export async function getStripeCustomerPaymentMethods(stripeCustomerId: string) {
  return await stripe.customers.listPaymentMethods(stripeCustomerId, {
    limit: 100,
  });
}
export async function getStripeCustomerInfo(stripeChargeId: string) {
  return await stripe.customers.retrieve(stripeChargeId);
}
export async function getStripeChargeInfo(stripeCustomerId: string) {
  return await stripe.charges.retrieve(stripeCustomerId);
}
export async function getStripePaymentIntent(paymentIntentId: string) {
  return await stripe.paymentIntents.retrieve(paymentIntentId);
}
export async function makePrimaryPaymentMethod(stripeCustomerId: string, paymentMethodId: string) {
  return await stripe.customers.update(stripeCustomerId, {
    invoice_settings: {
      default_payment_method: paymentMethodId,
    },
  });
}

export async function deleteStripePaymentMethod(paymentMethodId: string) {
  return await stripe.paymentMethods.detach(paymentMethodId);
}

export async function createStripeRefund(chargeId: string) {
  return await stripe.refunds.create({
    charge: chargeId,
  });
}
export async function createStripeDetailedRefund(chargeId: string, amount: number, reason: any) {
  return await stripe.refunds.create({
    charge: chargeId,
    amount: roundToTwoDigitsAfterComma(amount * 100),
    reason,
  });
}
