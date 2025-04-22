import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';
import {
  getResetPasswordRowByToken,
  removeTokenFromResetPasswordById,
} from '@/lib/api-helpers/resetUserPassword';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { getAuth0Token, resetPassword } = authHelpers();
    const { token, password } = request.body;
    const resetPasswordData = await getResetPasswordRowByToken(token);

    if (!resetPasswordData) {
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
      resetPasswordData.auth0UserId,
    );

    if (resetUserPasswordRes.data.length === 0) {
      return response.status(200).json({ success: false, error: 'Reset password failed' });
    }

    // if password reset success, remove token from db
    await removeTokenFromResetPasswordById(resetPasswordData.id);

    return response.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Reset password error', error);
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
