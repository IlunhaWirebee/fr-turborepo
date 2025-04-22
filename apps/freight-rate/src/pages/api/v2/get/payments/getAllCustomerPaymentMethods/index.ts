import { Auth0_TokenUserData } from '@/@types/main';
import { STRIPE } from '@/constants/dwolla';
import { getStripeCustomerInfo, getStripeCustomerPaymentMethods } from '@/lib/api-helpers/stripe';
import { db } from '@/server/db';
import { stripeCustomers, user } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  interface ResponseBody {
    stripePaymentMethods: any[];
    stripeCustomerId: string | null;
    defaultPaymentMethod: string;
  }

  const { customerId } = req.query;

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.isGodUser && customerId ? customerId : userData.customerId;

    const [stripeCustomersData, defaultPaymentMethod] = await Promise.all([
      db
        .select()
        .from(stripeCustomers)
        .where(and(eq(stripeCustomers.companyId, companyId as string))),
      getDefaultCustomerPaymentMethod(userData.sub, null),
    ]);

    if (!stripeCustomersData.length || !stripeCustomersData[0]?.stripeCustomerId) {
      return res.status(200).json({ success: true, paymentMethods: [], stripeCustomerId: null });
    }

    let responseBody: ResponseBody = {
      stripePaymentMethods: [],
      stripeCustomerId: null,
      defaultPaymentMethod,
    };

    const stripeCustomerId = stripeCustomersData[0]?.stripeCustomerId;

    const stripePaymentMethods = await getStripeCustomerPaymentMethods(stripeCustomerId);
    const stripePMs = stripePaymentMethods.data.map((pm) => {
      return {
        ...pm,
        pmId: pm.id,
        paymentProcessor: STRIPE,
      };
    });
    responseBody.stripePaymentMethods = stripePMs;
    responseBody.stripeCustomerId = stripeCustomerId;

    return res.status(200).json({
      success: true,
      ...responseBody,
    });
  } catch (error: any) {
    logger.error('Get all customer payment method error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const getDefaultCustomerPaymentMethod = async (
  auth0UserId: string,
  stripeCustomerId: string | null,
): Promise<string> => {
  const userCustomData = await db
    .select()
    .from(user)
    .where(and(eq(user.auth0UserId, auth0UserId)));

  if (!!userCustomData.length && userCustomData[0]?.defaultPaymentMethodId) {
    return userCustomData[0].defaultPaymentMethodId;
  }

  if (!stripeCustomerId) {
    return '';
  }

  const response: any = await getStripeCustomerInfo(stripeCustomerId);
  return response.invoice_settings.default_payment_method;
};
