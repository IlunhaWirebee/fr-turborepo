import { Auth0_TokenUserData } from '@/@types/main';
import { createZohoAccountsOnLogin } from '@/lib/api-helpers/login';
import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();
    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    await createZohoAccountsOnLogin({ auth0UserId: userData.sub });
    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('<enrichZohoFromLogin> endpoint error', error);
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
