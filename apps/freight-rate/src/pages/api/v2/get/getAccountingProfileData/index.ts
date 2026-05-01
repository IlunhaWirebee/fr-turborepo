import { Auth0_TokenUserData } from '@/@types/main';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();
    const { taiPrivateApiMiddleware } = taiApiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const customerId = userData.customerId;
    const taiAccountingProfileData = await taiPrivateApiMiddleware(
      'get',
      `/api/invoiceAccountingProfile/${customerId}`,
      {},
      {
        retryCount: 2,
        retryDelayMs: 1000,
      },
    );

    return res.status(200).json({
      success: true,
      accountingProfileData: taiAccountingProfileData.data,
    });
  } catch (error: any) {
    logger.error('<taiAccountingProfileData> Error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
