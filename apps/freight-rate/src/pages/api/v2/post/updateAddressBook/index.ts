import { Auth0_TokenUserData } from '@/@types/main';
import { db } from '@/server/db';
import { addressBook } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const {
      id,
      companyName,
      firstName,
      lastName,
      email,
      phone,
      address1,
      address2,
      city,
      state,
      zipCode,
      country,
      lat,
      lng,
    } = req.body;

    if (!companyName || !zipCode || !state) {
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
      companyName,
      firstName,
      lastName,
      email,
      phone,
      address1,
      address2,
      city,
      state,
      zipCode,
      country,
      lat,
      lng,
    };

    await db.update(addressBook).set(body).where(eq(addressBook.id, id));

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Update address book error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
