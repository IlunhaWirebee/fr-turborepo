import { Auth0_TokenUserData } from '@/@types/main';
import { db } from '@/server/db';
import { addressBook } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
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

    const addressBookData = await db
      .select()
      .from(addressBook)
      .where(eq(addressBook.companyId, companyId));

    return res.status(200).json({ success: true, addressBook: addressBookData });
  } catch (error: any) {
    logger.error('Get address book error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
