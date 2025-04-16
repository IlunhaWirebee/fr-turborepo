import { createStripePaymentIntent } from '@/lib/api-helpers/stripe';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { stripeCustomers } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { stripeCustomerId, paymentMethodId, total, withManualCapture, shipmentId } = req.body;

    if (!stripeCustomerId || !paymentMethodId || !total) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();

    const userData = await authMiddleware(req, res);

    const freightRateStripeCustomer = await db.query.stripeCustomers.findFirst({
      where: eq(stripeCustomers.companyId, userData.customerId),
    });

    if (freightRateStripeCustomer?.stripeCustomerId !== stripeCustomerId && !userData.isGodUser) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    const totalCents = Math.round(total * 100);

    const paymentIntent = await createStripePaymentIntent(
      totalCents,
      paymentMethodId,
      stripeCustomerId,
      withManualCapture,
      shipmentId,
    );

    return res.status(200).json({
      success: true,
      paymentIntent,
    });
  } catch (error: any) {
    logger.error('Create stripe payment intent error', error);

    if (error?.type === 'StripeCardError') {
      return res.status(400).json({ error: 'StripeCardError', success: false });
    }
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    return res
      .status(500)
      .json({ error: 'Something went wrong. Please try again later', success: false });
  }
};
