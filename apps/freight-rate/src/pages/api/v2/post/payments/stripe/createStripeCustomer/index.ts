import { Auth0_TokenUserData } from '@/@types/main';
import { createStripeCustomer } from '@/lib/api-helpers/stripe';
import { db } from '@/server/db';
import { stripeCustomers, user } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const customerBody = req.body;

    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const isAdminUser = userData.isAdminUser;

    const customerId =
      userData.isGodUser && customerBody?.customerId
        ? customerBody.customerId
        : userData.customerId;

    if (isAdminUser === 'false') {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const [existingStripeCustomer, freightRateUser] = await Promise.all([
      db.select().from(stripeCustomers).where(eq(stripeCustomers.companyId, customerId)),
      db.query.user.findFirst({ where: eq(user.customerId, customerId) }),
    ]);

    logger.info('Create stripe customer', {
      customerId,
      existingStripeCustomer,
      freightRateUser,
    });

    if (existingStripeCustomer.length) {
      return res.status(200).json({
        error: 'Company already exist',
        success: true,
        stripeCustomerId: existingStripeCustomer[0].stripeCustomerId,
      });
    }

    const body = {
      address: customerBody.address,
      phone: customerBody.phone,
      payment_method: customerBody.payment_method,
      name: `${freightRateUser?.companyName || userData.companyName}`,
      email: freightRateUser?.email || userData.email,
      description: `Tai company id ${customerId}, Tai staff id ${freightRateUser?.staffId}`,
    };

    const response = await createStripeCustomer(body);

    const frStripeCustomer = {
      auth0UserId: freightRateUser?.auth0UserId || userData.sub,
      companyId: customerId,
      staffId: freightRateUser?.staffId,
      stripeCustomerId: response.id,
    };

    await db.insert(stripeCustomers).values(frStripeCustomer);

    return res.status(200).json({
      success: true,
      stripeCustomerId: response.id,
    });
  } catch (error: any) {
    logger.error('Create stripe customer error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    if (error?.code === 'ERR_BAD_REQUEST' && error?.response.data?.message) {
      return res.status(400).json({ error: error?.response.data?.message, success: false });
    }
    return res.status(500).json({ error: 'Something went wrong.', success: false });
  }
};
