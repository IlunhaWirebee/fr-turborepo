import Stripe from 'stripe';

export interface ExtraChargePaidBody {
  extraChargeId: number;
  extraChargeType: string;
  shipmentId: any;
  paidAmount: number;
  paymentIntent?: Stripe.PaymentIntent | null;
  taiShipmentStatus: string;
  isFirstShipmentPayment: boolean;
  dwollaTransactionId?: string;
  shipmentCustomerId: number;
  disclaimerId?: string;
}

export interface CreatePaymentIntentBody {
  paymentMethodId: string;
  total: number;
  stripeCustomerId: string;
  shipmentId?: number;
}
export interface CreateDwollaTransferBody {
  fundingSourceId: string;
  amount: number;
  shipmentId: string;
  extraChargeId: string;
}
