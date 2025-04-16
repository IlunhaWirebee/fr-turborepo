import { Auth0_TokenUserData } from '@/@types/main';
import { getStripeCustomerInfo, getStripeCustomerPaymentMethods } from '@/lib/api-helpers/stripe';
import { db } from '@/server/db';
import { stripeCustomers } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;

    const stripeCustomersData = await db
      .select()
      .from(stripeCustomers)
      .where(and(eq(stripeCustomers.companyId, companyId)));

    if (!stripeCustomersData.length) {
      return res.status(200).json({ success: true, paymentMethods: [], stripeCustomerId: null });
    }

    const stripeCustomerId = stripeCustomersData[0].stripeCustomerId;

    const [customerPaymentMethods, customerInfo]: Array<any> = await Promise.all([
      getStripeCustomerPaymentMethods(stripeCustomerId),
      getStripeCustomerInfo(stripeCustomerId),
    ]);

    return res.status(200).json({
      success: true,
      paymentMethods: customerPaymentMethods.data,
      stripeCustomerId,
      defaultPaymentMethod: customerInfo.invoice_settings.default_payment_method,
    });
  } catch (error: any) {
    logger.error('Get all customer payment method error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
