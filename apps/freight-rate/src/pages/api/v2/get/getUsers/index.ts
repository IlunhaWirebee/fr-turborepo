import { Auth0_TokenUserData } from '@/@types/main';
import { apiHelpers } from '@/lib/apiHelpers';
import { authHelpers } from '@/lib/authHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = apiHelpers();
    const { getAuth0Token, getAuth0UsersByCompanyId } = authHelpers();

    const [userData, tokenResponse]: [Auth0_TokenUserData, { data: { access_token: string } }] =
      await Promise.all([authMiddleware(req, res), getAuth0Token()]);

    const { access_token } = tokenResponse.data;

    const companyId = userData.customerId;

    const users = await getAuth0UsersByCompanyId(companyId as string, access_token);

    return res.status(200).json({ success: true, users: users.data });
  } catch (error: any) {
    logger.error('Get users error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
