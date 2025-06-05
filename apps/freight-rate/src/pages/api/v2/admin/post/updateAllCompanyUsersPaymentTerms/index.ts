import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { Auth0_TokenUserData } from '@/@types/main';
import { db } from '@/server/db';
import { user } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { terms, taiCustomerId } = req.body;

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    if (userData?.isGodUser !== 'true') {
      return res.status(403).json({ error: 'Forbidden', success: false });
    }
    await db
      .update(user)
      .set({
        paymentTerms: terms,
      })
      .where(eq(user.customerId, taiCustomerId));

    return res.status(200).json({
      success: true,
      message: `Payment terms updated to ${terms} for all users in company with ID ${taiCustomerId}`,
    });
  } catch (error: any) {
    logger.error('updateAllCompanyUsersPaymentTerms', error);
    return res.status(500).json({ error: 'Internal Server Error', success: false });
  }
};
