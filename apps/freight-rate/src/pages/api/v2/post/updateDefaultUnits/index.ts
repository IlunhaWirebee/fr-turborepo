import { Auth0_TokenUserData } from '@/@types/main';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import {
  getDefaultCompanyUnitsByCompanyId,
  insertDefaultCompanyUnits,
  updateDefaultCompanyUnits,
} from '@/lib/api-helpers/defaultCompanyUnits';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { defaultUnits } = req.body;

    if (!defaultUnits) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const companyId = userData.customerId;
    const staffId = userData.staffId;
    const auth0UserId = userData.sub;

    const body = {
      auth0UserId,
      companyId,
      staffId,
      defaultUnits,
    };

    const defaultUnitsData = await getDefaultCompanyUnitsByCompanyId(companyId);
    if (defaultUnitsData) {
      await updateDefaultCompanyUnits({ body: { defaultUnits }, id: defaultUnitsData.id });
      return res.status(200).json({
        success: true,
      });
    }
    await insertDefaultCompanyUnits(body);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Update default units error', error);

    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
