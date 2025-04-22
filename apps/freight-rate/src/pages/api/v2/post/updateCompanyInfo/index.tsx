import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { Auth0_TokenUserData } from '@/@types/main';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { invoiceAddress, name, phone, mobile, fax, webAddress } = req.body;

    const { authMiddleware } = authHelpers();
    const { updateTaiCompany } = taiApiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    if (userData.isAdminUser !== 'true') {
      return res
        .status(401)
        .json({ error: 'You do not have permission to this endpoint', success: false });
    }

    const updateTaiCompanyBody = {
      alertEmail: null,
      phone,
      mobile,
      fax,
      organizationId: userData.customerId,
      name,
      webAddress,
      enabled: 1,
      parentId: process.env.NEXT_PRIVATE_TAI_ADMIN_PARENT_COMPANY_ID || '',
      invoiceAddress,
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
