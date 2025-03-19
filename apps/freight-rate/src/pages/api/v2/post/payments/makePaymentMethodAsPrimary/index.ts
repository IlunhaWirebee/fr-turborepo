import { Auth0_TokenUserData } from '@/@types/main';
import { apiHelpers } from '@/lib/apiHelpers';
import { authHelpers } from '@/lib/authHelpers';
import { db } from '@/server/db';
import { user } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { paymentMethodId } = req.body;

    if (!paymentMethodId) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = apiHelpers();
    const { getAuth0UsersByCompanyId, getAuth0Token } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const isAdminUser = userData.isAdminUser;

    if (isAdminUser === 'false') {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }
    const auth0Token = await getAuth0Token();
    const companyUsers = await getAuth0UsersByCompanyId(
      userData.customerId,
      auth0Token.data.access_token,
    );

    await companyUsers.data.reduce(async (accPromise, userItemData) => {
      return accPromise.then(async () => {
        await db
          .update(user)
          .set({ defaultPaymentMethodId: paymentMethodId })
          .where(eq(user.auth0UserId, userItemData.user_id));
      });
    }, Promise.resolve());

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
