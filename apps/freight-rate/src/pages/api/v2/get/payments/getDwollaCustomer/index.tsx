import { Auth0_TokenUserData } from '@/@types/main';
import { db } from '@/server/db';
import { dwollaCustomers } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;

    const dwollaCustomerData = await db.query.dwollaCustomers.findFirst({
      columns: {
        dwollaId: true,
        isUserNotifiedAboutStoppingDwolla: true,
        companyId: true,
      },
      where: and(
        eq(dwollaCustomers.companyId, companyId),
        eq(dwollaCustomers.isUserNotifiedAboutStoppingDwolla, false),
      ),
    });

    if (!dwollaCustomerData) {
      return res.status(200).json({ success: true, dwollaCustomerId: null });
    }

    const dwollaCustomerId = dwollaCustomerData?.dwollaId;

    logger.info('Get dwolla customer info success', { dwollaCustomerId, email: userData.email });

    return res.status(200).json({
      success: true,
      dwollaCustomerId,
    });
  } catch (error: any) {
    logger.error('Get dwolla customer info error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
