import { Auth0_TokenUserData } from '@/@types/main';
import { authHelpers } from '@/lib/authHelpers';
import { getDwollaApiAccessToken, removeDwollaFS } from '@/lib/dwollaApiHelpers';
import { db } from '@/server/db';
import { dwollaFundingSource } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { foundingSourceId } = req.body;

    if (!foundingSourceId) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const isAdminUser = userData.isAdminUser;

    if (isAdminUser === 'false') {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const token = await getDwollaApiAccessToken();
    await removeDwollaFS(foundingSourceId, token);

    await db
      .delete(dwollaFundingSource)
      .where(eq(dwollaFundingSource.fundingSourceId, foundingSourceId));

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    console.error('error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
