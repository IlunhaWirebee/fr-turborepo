import { Auth0_TokenUserData, Auth0_UserProfileType } from '@/@types/main';
import { authHelpers } from '@/lib/authHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { updateUserByAuth0Id } from '@/lib/api-helpers/users';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { isAdminUser, auth0UserId } = req.body;

    const { getAuth0Token, getAuth0UserByUserId, updateAuth0UserData, authMiddleware } =
      authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    if (userData.isAdminUser !== 'true') {
      return res
        .status(401)
        .json({ error: 'You do not have permission to this endpoint', success: false });
    }

    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    const userResponse = await getAuth0UserByUserId(auth0UserId, access_token);

    const auth0UserData: Auth0_UserProfileType = userResponse.data;

    await Promise.all([
      updateAuth0UserData(
        auth0UserData.user_id,
        {
          user_metadata: {
            ...auth0UserData.user_metadata,
            isAdminUser,
          },
        },
        access_token,
      ),
      updateUserByAuth0Id({
        auth0UserId,
        userData: {
          isAdminUser,
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Update user role error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
