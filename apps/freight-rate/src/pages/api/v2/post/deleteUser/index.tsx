import { Auth0_TokenUserData } from '@/@types/main';
import { apiHelpers } from '@/lib/apiHelpers';
import { authHelpers } from '@/lib/authHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { generatePassword } from '@/lib/helpers';
import { logger } from '@/lib/services/logsApiProvider';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { auth0UserId, staffId, firstName, lastName } = req.body;

    const { authMiddleware } = apiHelpers();
    const { updateTaiStaffAccount } = taiApiHelpers();
    const { getAuth0Token, deleteAuth0User } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    if (userData.isAdminUser !== 'true') {
      return res
        .status(401)
        .json({ error: 'You do not have permission to this endpoint', success: false });
    }

    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    await deleteAuth0User(auth0UserId, access_token);

    if (!staffId) {
      return res.status(200).json({
        success: true,
      });
    }

    const contactName = `${firstName} ${lastName}`;

    const generatedPassword = generatePassword();
    const updateTaiStaffBody = {
      staffId,
      contactName,
      enabled: false,
      password: generatedPassword,
    };

    await updateTaiStaffAccount(updateTaiStaffBody);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Delete user error error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
