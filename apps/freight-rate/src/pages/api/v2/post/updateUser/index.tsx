import { Auth0_TokenUserData, Auth0_UserProfileType } from '@/@types/main';
import { authHelpers } from '@/lib/authHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { db } from '@/server/db';
import { user } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { decryptString, fromBase64 } from '@/lib/helpers';
import { logger } from '@/lib/services/logsApiProvider';
import { updateUserByAuth0Id } from '@/lib/api-helpers/users';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { email, firstName, lastName, role, auth0UserId, staffId } = req.body;

    const { updateTaiStaffAccount } = taiApiHelpers();
    const { getAuth0Token, updateAuth0UserData, getAuth0UserByUserId, authMiddleware } =
      authHelpers();
    const { taiPrivateApiMiddleware } = taiApiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    if (userData.isAdminUser !== 'true') {
      return res
        .status(401)
        .json({ error: 'You do not have permission to this endpoint', success: false });
    }

    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    const userResponse = await getAuth0UserByUserId(auth0UserId, access_token);

    const userToUpdate: Auth0_UserProfileType = userResponse.data;

    const body = {
      email,
      user_metadata: {
        ...userToUpdate.user_metadata,
        firstName,
        lastName,
        isAdminUser: role === 'admin' ? 'true' : 'false',
      },
    };

    const contactName = `${firstName} ${lastName}`;

    await Promise.all([
      updateAuth0UserData(auth0UserId, body, access_token),
      updateUserByAuth0Id({
        auth0UserId,
        userData: {
          firstName,
          lastName,
          email,
          isAdminUser: role === 'admin' ? 'true' : 'false',
        },
      }),
    ]);

    if (!staffId) {
      return res.status(200).json({
        success: true,
      });
    }
    const taiStaffInfo = await taiPrivateApiMiddleware(
      'get',
      `/api/customerstaff/edit/${staffId}`,
      {},
      {
        retryCount: 2,
        retryDelayMs: 1000,
      },
    );

    const passwordEncoded = await db.select().from(user).where(eq(user.auth0UserId, auth0UserId));

    if (!passwordEncoded.length) {
      return res.status(200).json({
        error: 'User not found',
        success: false,
      });
    }
    const privateKey = fromBase64(process.env.NEXT_PRIVATE_DECRYPTING_PRIVATE_KEY || '');
    const password = decryptString(passwordEncoded[0].password as string, privateKey);

    const {
      proofOfDeliveryNotification,
      shipmentDeliveredStatusChangeNotification,
      shipmentOutForDeliveryStatusChangeNotification,
      shipmentPickedUpStatusChangeNotification,
      shipmentStatusChangeNotification,
      includeInARCollectionNotices,
      invoiceNotification,
    } = taiStaffInfo.data;

    const updateTaiStaffBody = {
      staffId,
      contactName,
      enabled: true,
      password: password,
      proofOfDeliveryNotification,
      shipmentDeliveredStatusChangeNotification,
      shipmentOutForDeliveryStatusChangeNotification,
      shipmentPickedUpStatusChangeNotification,
      shipmentStatusChangeNotification,
      includeInARCollectionNotices,
      invoiceNotification,
    };

    await updateTaiStaffAccount(updateTaiStaffBody);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Update user error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
