import { Auth0_TokenUserData } from '@/@types/main';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { getUserByAuth0Id } from '@/lib/api-helpers/users';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const user = await getUserByAuth0Id(userData.sub);

    if (!user) {
      return res.status(200).json({
        success: false,
        paymentTerms: '',
      });
    }

    return res.status(200).json({
      success: true,
      paymentTerms: user.paymentTerms || '',
    });
  } catch (error: any) {
    logger.error('Get company info error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
