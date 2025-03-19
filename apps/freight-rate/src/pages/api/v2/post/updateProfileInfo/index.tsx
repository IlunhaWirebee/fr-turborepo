import { Auth0_TokenUserData, Auth0_UserProfileType } from '@/@types/main';
import { apiHelpers } from '@/lib/apiHelpers';
import { authHelpers } from '@/lib/authHelpers';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { email, firstName, lastName, notifications } = req.body;

    const { authMiddleware } = apiHelpers();
    const { getAuth0Token, getAuth0UserByUserId, updateAuth0UserData } = authHelpers();
    const { taiPrivateApiMiddleware } = taiApiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    const userResponse = await getAuth0UserByUserId(userData.sub, access_token);

    const auth0UserData: Auth0_UserProfileType = userResponse.data;

    const taiUserName =
      auth0UserData.user_metadata.isAdminUser === 'true' &&
      auth0UserData.user_metadata?.isMainUser === 'true'
        ? `${firstName} ${lastName} Admin`
        : `${firstName} ${lastName}`;

    const updateTaiStaffBody = {
      email,
      login: email,
      phone: auth0UserData.user_metadata.mobileNumber,
      mobile: auth0UserData.user_metadata.officeNumber,
      organizationId: auth0UserData.user_metadata.customerId,
      organizationName: auth0UserData.user_metadata.companyName,
      contactName: taiUserName,
      staffId: auth0UserData.user_metadata.staffId,
      enabled: 1,
      ...notifications,
    };

    await updateTaiStaff(updateTaiStaffBody, taiPrivateApiMiddleware);

    await updateAuth0UserData(
      auth0UserData.user_id,
      {
        user_metadata: {
          ...auth0UserData.user_metadata,
          firstName,
          lastName,
        },
      },
      access_token,
    );

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Update profile info error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const updateTaiStaff = async (updateTaiStaffBody, apiCallback) => {
  try {
    await apiCallback('put', `/api/customerstaff`, updateTaiStaffBody);
  } catch (error) {
    let secondTaiFetch = await apiCallback('put', `/api/customerstaff`, updateTaiStaffBody);

    if (!secondTaiFetch.data) {
      throw new Error('An error occurred while updating the profile info in the TAI');
    }
  }
};
