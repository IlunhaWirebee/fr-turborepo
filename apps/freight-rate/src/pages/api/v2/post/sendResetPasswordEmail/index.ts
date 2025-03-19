import { serverErrorsConstants } from '@/constants/server';
import { authHelpers } from '@/lib/authHelpers';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { db } from '@/server/db';
import { resetUserPassword } from '@/server/db/schema';
import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { email } = request.body;
  const { sendResetPasswordEmail } = sendEmailHelpers();
  const { getAuth0Token, getAuth0UsersByEmail } = authHelpers();
  try {
    // get auth0 token
    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    // Check if the email exists in the database
    const userEmailsResponse = await getAuth0UsersByEmail(email, access_token);

    if (userEmailsResponse.data.length === 0) {
      return response.status(200).json({
        error: 'User not found',
        errorCode: serverErrorsConstants.userNotExist,
        success: false,
      });
    }
    if (userEmailsResponse.data[0].email_verified === false) {
      return response.status(200).json({
        error: 'Email has been sent',
        errorCode: serverErrorsConstants.emailNotVerified,
        success: false,
      });
    }

    const token = crypto.randomBytes(16).toString('hex');

    // expired at 1 day
    const expiredAt = new Date();
    expiredAt.setDate(expiredAt.getDate() + 1);

    await setResetPasswordDataToDB(userEmailsResponse.data[0].user_id, token, expiredAt);

    //generate url
    const redirectPageUrl = `${
      process.env.NEXT_PUBLIC_API_ENDPOINT_URL
    }/reset-password-confirm?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;

    // // send template to client with sendgrid
    await sendResetPasswordEmail(email, redirectPageUrl);

    return response.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Send reset password error', error);
    return response.status(500).json({
      error: 'An error occurred',
      errorCode: serverErrorsConstants.serverError,
      success: false,
    });
  }
};

const setResetPasswordDataToDB = async (auth0UserId, token, expiredAt) => {
  const userPasswordResetData = await db
    .select()
    .from(resetUserPassword)
    .where(eq(resetUserPassword.auth0UserId, auth0UserId));

  if (userPasswordResetData.length > 0) {
    await db
      .update(resetUserPassword)
      .set({
        auth0UserId,
        token,
        expiredAt,
      })
      .where(eq(resetUserPassword.auth0UserId, auth0UserId));
    return;
  }
  await db.insert(resetUserPassword).values({
    auth0UserId,
    token,
    expiredAt,
  });
};
