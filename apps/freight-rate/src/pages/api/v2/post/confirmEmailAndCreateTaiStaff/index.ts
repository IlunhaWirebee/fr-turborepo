import { apiDrizzleHelpers } from '@/lib/apiDrizzleHelpers';
import { authHelpers } from '@/lib/authHelpers';
import { decryptString, fromBase64, generatePassword } from '@/lib/helpers';
import { db } from '@/server/db';
import { eq } from 'drizzle-orm';
import { serverErrorsConstants } from '@/constants/server';
import { signUpStaffEmailToken } from '@/server/db/schema';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';
import { Auth0_UserProfileType } from '@/@types/main';
import { createUserRecord } from '@/lib/api-helpers/users';
import { createZohoAccountsOnLogin } from '@/lib/api-helpers/login';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  try {
    const { token } = request.body;

    const { getAuth0Token, getAuth0UsersByEmail, activateUserVerifiedStatus, updateAuth0UserData } =
      authHelpers();
    const { clearLifetimeToken } = apiDrizzleHelpers();
    const { createTaiStaffAccount } = taiApiHelpers();

    const privateKey = fromBase64(process.env.NEXT_PRIVATE_DECRYPTING_PRIVATE_KEY || '');

    const decryptedString = decryptString(token, privateKey);

    // get auth0 token
    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    const { email, lifetimeToken, auth0UserId, staffId, staffPassword } =
      getDataFromDecryptedString(decryptedString);

    if (!email || !lifetimeToken || !auth0UserId) {
      logger.error(`<confirmEmailAndCreateTaiStaff> Invalid link`);
      return response.status(200).json({
        error: 'Invalid link',
        errorCode: serverErrorsConstants.linkInvalid,
        success: false,
      });
    }

    const linkLifetimeTokenResponse = await checkIfTokenExistsInDb(
      lifetimeToken,
      signUpStaffEmailToken,
    );

    if (!linkLifetimeTokenResponse.success) {
      return response.status(200).json(linkLifetimeTokenResponse);
    }

    // Check if the email exists in the database
    const userEmailsResponse = await getAuth0UsersByEmail(email.toLowerCase(), access_token);

    // verify user email in auth0
    const userEmailVerifiedResponse = await activateUserVerifiedStatus(
      userEmailsResponse.data[0],
      access_token,
    );

    if (!userEmailVerifiedResponse.data.email_verified)
      return response.status(200).json({ error: 'User email not verified', success: false });

    const userResponse = userEmailsResponse.data[0];

    // generate random password
    const password = generatePassword();

    const organizationId = userResponse.user_metadata.customerId;
    const contactName = `${userResponse.user_metadata.firstName} ${userResponse.user_metadata.lastName}`;

    const staffAccountResponse = await createTaiStaffAccount({
      organizationId,
      email,
      password,
      contactName,
      staffId,
    });

    await updateAuth0UserData(
      userResponse.user_id,
      {
        user_metadata: {
          ...userResponse.user_metadata,
          staffId: staffAccountResponse.staffId.toString(),
        },
      },
      access_token,
    );
    const newUserData: Auth0_UserProfileType = {
      ...userResponse,
      user_metadata: {
        ...userResponse.user_metadata,
        staffId: staffAccountResponse.staffId.toString(),
      },
    };

    await createUserRecord({ userData: newUserData, password });

    await createZohoAccountsOnLogin({
      auth0UserId: userResponse.user_id,
    });

    await clearLifetimeToken(linkLifetimeTokenResponse.id as number, signUpStaffEmailToken);

    return response.status(200).json({ email: email, password: staffPassword, success: true });
  } catch (error: any) {
    logger.error(`<confirmEmailAndCreateTaiStaff> Error: ${error.message}`);
    return response.status(200).json({
      error: 'An error occurred',
      errorCode: serverErrorsConstants.serverError,
      success: false,
    });
  }
};

async function checkIfTokenExistsInDb(token: string, table: any) {
  const linkLifetimeTokenData = await db
    .select()
    .from(table)
    .limit(1)
    .where(eq(table.token, token));

  if (linkLifetimeTokenData.length === 0) {
    return {
      error: 'Token not found',
      errorCode: serverErrorsConstants.linkExpired,
      success: false,
    };
  }

  return { success: true, id: linkLifetimeTokenData[0]?.id };
}

function getDataFromDecryptedString(inputString: string) {
  // Regular expression to match all values
  const emailRegex = /email=([^&]+)/;
  const lifetimeTokenRegex = /lifetimeToken=([^&]+)/;
  const auth0UserIdRegex = /auth0UserId=([^&]+)/;
  const staffIdRegex = /staffId=([^&]+)/;
  const staffPasswordRegex = /password=([^&]+)/;

  // Extract all values
  const emailMatch = inputString.match(emailRegex);
  const lifetimeTokenMatch = inputString.match(lifetimeTokenRegex);
  const auth0UserIdRegexMatch = inputString.match(auth0UserIdRegex);
  const staffIdRegexMatch = inputString.match(staffIdRegex);
  const staffPasswordMatch = inputString.match(staffPasswordRegex);

  // Check if matches were found
  const email = emailMatch ? emailMatch[1] : '';
  const lifetimeToken = lifetimeTokenMatch ? lifetimeTokenMatch[1] : '';
  const auth0UserId = auth0UserIdRegexMatch ? auth0UserIdRegexMatch[1] : '';
  const staffId = staffIdRegexMatch ? staffIdRegexMatch[1] : '';
  const staffPassword = staffPasswordMatch ? staffPasswordMatch[1] : '';

  return { email, lifetimeToken, auth0UserId, staffId, staffPassword };
}
