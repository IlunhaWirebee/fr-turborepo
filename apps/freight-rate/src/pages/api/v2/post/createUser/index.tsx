import { Auth0_TokenUserData, Auth0_UserProfileType } from '@/@types/main';
import { authHelpers } from '@/lib/authHelpers';
import { generatePassword } from '@/lib/helpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { encryptString, fromBase64 } from '@/lib/helpers';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { signUpStaffEmailToken, UserPaymentTerms } from '@/server/db/schema';
import crypto from 'crypto';
import { apiDrizzleHelpers } from '@/lib/apiDrizzleHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { createUserRecord, getUserByAuth0Id } from '@/lib/api-helpers/users';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const SOTERIA_EMAIL_DOMAIN = '@soterialogistics.com';

    const { email, firstName, lastName, role } = req.body;

    const { authMiddleware } = authHelpers();
    const { getAuth0Token, getAuth0UserByUserId, createUserInAuth0 } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    const [userResponse, internalUser] = await Promise.all([
      getAuth0UserByUserId(userData.sub, access_token),
      getUserByAuth0Id(userData.sub),
    ]);

    const auth0UserData: Auth0_UserProfileType = userResponse.data;

    if (auth0UserData.user_metadata.isAdminUser !== 'true') {
      return res
        .status(401)
        .json({ error: 'You do not have permission to this endpoint', success: false });
    }
    const generatedPassword = generatePassword();
    const body: any = {
      email,
      password: generatedPassword,
      user_metadata: {
        firstName,
        lastName,
        isAdminUser: role === 'admin' ? 'true' : 'false',
        isMainUser: 'false',
        customerId: auth0UserData.user_metadata.customerId,
        companyName: auth0UserData.user_metadata.companyName,
        isIndividualUser: auth0UserData.user_metadata.isIndividualUser,
      },
    };

    const isGodUser = email.includes(SOTERIA_EMAIL_DOMAIN);

    if (isGodUser) {
      body.user_metadata.isGodUser = 'true';
    }

    const user = await createUserInAuth0(body, access_token);

    await createUserRecord({
      userData: user,
      password: generatedPassword,
      paymentTerms: internalUser?.paymentTerms as UserPaymentTerms,
    });
    await sendStaffEmailVerification({
      email,
      password: generatedPassword,
      auth0UserId: user.user_id,
      companyName: auth0UserData.user_metadata.companyName,
      staffId: auth0UserData.user_metadata.staffId,
    });

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Create staff error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    if (error?.response?.data?.errorCode === 'auth0_idp_error') {
      return res
        .status(200)
        .json({ error: 'Invalid email address.', errorCode: 'auth0_idp_error', success: false });
    }

    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const sendStaffEmailVerification = async ({
  email,
  password,
  auth0UserId,
  companyName,
  staffId,
}) => {
  const { sendStaffEmailVerification } = sendEmailHelpers();
  const { saveLifetimeToken } = apiDrizzleHelpers();
  try {
    // hash email
    const publicKey = fromBase64(process.env.NEXT_PRIVATE_ENCRYPTING_PUBLIC_KEY || '');
    const lifetimeToken = crypto.randomBytes(16).toString('hex');

    const preparedEmail = email.toLowerCase();

    const stringToEncrypt = `email=${preparedEmail}&lifetimeToken=${lifetimeToken}&auth0UserId=${auth0UserId}&staffId=${staffId}&password=${password}`;

    const hashedData = encryptString(stringToEncrypt, publicKey);

    //generate url
    const successfulPageUrl = `${
      process.env.NEXT_PUBLIC_API_ENDPOINT_URL
    }/staff/email-confirmed?token=${encodeURIComponent(hashedData)}`;

    await saveLifetimeToken(preparedEmail, lifetimeToken, signUpStaffEmailToken);

    // send template to client with sendgrid
    await sendStaffEmailVerification(preparedEmail, successfulPageUrl, password, companyName);

    return;
  } catch (error: any) {
    logger.error('Create user error', error);
    throw new Error('An error occurred');
  }
};
