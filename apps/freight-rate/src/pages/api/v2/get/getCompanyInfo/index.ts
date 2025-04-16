import { Auth0_TokenUserData } from '@/@types/main';
import { getImageFromS3 } from '@/lib/awsHelpers';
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
    const { taiPrivateApiMiddleware, getTaiCustomer } = taiApiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const customerId = userData.customerId;

    const s3ImageUrl = `static/avatar_${userData.customerId}.png`;

    const [promise1, promise2] = await Promise.allSettled([
      taiPrivateApiMiddleware('get', `/api/customer/edit/${customerId}`, {}),
      getImageFromS3(s3ImageUrl),
    ]);

    const taiCompanyInfo = promise1.status === 'fulfilled' && promise1.value;
    const avatar = promise2.status === 'fulfilled' && promise2.value;

    const { name, phone, mobile, fax, webAddress, invoiceAddress } = taiCompanyInfo.data;

    return res.status(200).json({
      success: true,
      companyData: {
        name,
        phone,
        mobile,
        fax,
        webAddress,
        invoiceAddress,
        companyId: userData.customerId,
        avatar: avatar || '',
      },
    });
  } catch (error: any) {
    logger.error('Get company info error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
