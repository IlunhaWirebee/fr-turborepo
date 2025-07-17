import { Auth0_TokenUserData } from '@/@types/main';
import { setDefaultPaymentMethodByUserId } from '@/lib/api-helpers/users';
import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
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

    const { authMiddleware } = authHelpers();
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
        await setDefaultPaymentMethodByUserId(userItemData.user_id, paymentMethodId);
      });
    }, Promise.resolve());

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Make stripe pm as primary error', {
      error: JSON.stringify(error),
    });
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
