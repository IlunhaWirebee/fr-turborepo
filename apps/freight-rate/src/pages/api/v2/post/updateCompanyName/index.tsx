import { NextApiRequest, NextApiResponse } from 'next';
import { Auth0_TokenUserData } from '@/@types/main';
import { logger } from '@/lib/services/logsApiProvider';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { companyName } = req.body;

    const { authMiddleware } = authHelpers();
    const { updateTaiCompany, taiPrivateApiMiddleware } = taiApiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    if (userData.isAdminUser !== 'true' || userData.isMainUser !== 'true') {
      return res
        .status(403)
        .json({ error: 'You do not have permission to this endpoint', success: false });
    }

    const customerId = userData.customerId;

    const taiCompany = await taiPrivateApiMiddleware(
      'get',
      `/api/customer/edit/${customerId}`,
      {},
      {
        retryCount: 2,
        retryDelayMs: 1000,
      },
    );
    const { phone, mobile, fax, webAddress, invoiceAddress } = taiCompany.data;

    const updateTaiCompanyBody = {
      alertEmail: null,
      phone,
      mobile,
      fax,
      organizationId: userData.customerId,
      name: companyName,
      webAddress,
      enabled: 1,
      parentId: process.env.NEXT_PRIVATE_TAI_ADMIN_PARENT_COMPANY_ID || '',
      invoiceAddress: {
        ...invoiceAddress,
        companyName: companyName,
      },
    };

    await updateTaiCompany(updateTaiCompanyBody);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Update company info error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
