import { Auth0_TokenUserData } from '@/@types/main';
import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { dwollaCustomers } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const forwarded = req.headers['x-forwarded-for'];
  const ip = typeof forwarded === 'string' ? forwarded.split(/, /)[0] : req.socket.remoteAddress;

  try {
    const { dwollaCustomerId }: { dwollaCustomerId: string } = req.body;
    const { authMiddleware } = authHelpers();

    if (!dwollaCustomerId) {
      return res.status(400).json({ error: 'Missing required fields', success: false });
    }

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    logger.info('Dwolla customer notified about stopping using dwolla', {
      dwollaCustomerId,
      email: userData.email,
    });

    await db
      .update(dwollaCustomers)
      .set({
        isUserNotifiedAboutStoppingDwolla: true,
      })
      .where(
        and(
          eq(dwollaCustomers.companyId, userData.customerId),
          eq(dwollaCustomers.dwollaId, dwollaCustomerId),
        ),
      );

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Create founding source error', { error });

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
