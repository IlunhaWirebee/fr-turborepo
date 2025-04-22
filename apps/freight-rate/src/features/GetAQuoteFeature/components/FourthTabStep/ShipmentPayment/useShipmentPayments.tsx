import { ApiService } from '@/lib/services';

export const useShipmentPayments = () => {
  const createPaymentIntent = async (
    paymentMethodId: string,
    total: number,
    stripeCustomerId: string,
    withManualCapture: boolean,
  ) => {
    return ApiService.post('/api/v2/post/payments/stripe/createPaymentIntent', {
      paymentMethodId,
      total,
      stripeCustomerId,
      withManualCapture,
    });
  };

  return { createPaymentIntent };
};
