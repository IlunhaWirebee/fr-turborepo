import { Auth0_TokenUserData } from '@/@types/main';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { getDefaultCompanyUnitsByCompanyId } from '@/lib/api-helpers/defaultCompanyUnits';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;

    const defaultUnitsResponse = await getDefaultCompanyUnitsByCompanyId(companyId);

    if (!defaultUnitsResponse) {
      return res.status(200).json({ success: true, defaultUnits: null });
    }

    return res.status(200).json({ success: true, defaultUnits: defaultUnitsResponse.defaultUnits });
  } catch (error: any) {
    logger.error('Get default units error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
