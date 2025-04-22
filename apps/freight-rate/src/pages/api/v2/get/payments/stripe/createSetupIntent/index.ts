import { Auth0_TokenUserData } from '@/@types/main';
import { createStripeSetupIntent } from '@/lib/api-helpers/stripe';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { stripeCustomerId } = req.query;

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const isAdminUser = userData.isAdminUser;

    if (isAdminUser === 'false') {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const intent = await createStripeSetupIntent(stripeCustomerId as string);

    return res.status(200).json({
      success: true,
      id: intent.id,
      clientSecret: intent.client_secret,
    });
  } catch (error: any) {
    logger.error('Create setup intent error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
