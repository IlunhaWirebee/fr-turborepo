import { authHelpers } from '@/lib/authHelpers';
import { db } from '@/server/db';
import { resetUserPassword } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { getAuth0Token, resetPassword } = authHelpers();
    const { token, password } = request.body;
    const resetPasswordData = await db
      .select()
      .from(resetUserPassword)
      .limit(1)
      .where(eq(resetUserPassword.token, token));

    if (resetPasswordData.length === 0) {
      return response
        .status(200)
        .json({ error: 'Token not found', errorCode: 'expired', success: false });
    }

    // get auth0 token
    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    const resetUserPasswordRes = await resetPassword(
      password,
      access_token,
      resetPasswordData[0].auth0UserId,
    );

    if (resetUserPasswordRes.data.length === 0) {
      return response.status(200).json({ success: false, error: 'Reset password failed' });
    }

    // if password reset success, remove token from db
    await db
      .update(resetUserPassword)
      .set({ token: null })
      .where(eq(resetUserPassword.id, resetPasswordData[0].id));

    return response.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Reset password error', error);
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
