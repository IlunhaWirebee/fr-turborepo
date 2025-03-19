import { serverErrorsConstants } from '@/constants/server';
import { apiHelpers } from '@/lib/apiHelpers';
import { authHelpers } from '@/lib/authHelpers';
import axios, { AxiosError } from 'axios';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = apiHelpers();
    const { getAuth0Token, resetPassword } = authHelpers();
    const { currentPassword, newPassword } = req.body;

    const userDataFromToken: any = await authMiddleware(req, res);

    await axios.post(`https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/oauth/token`, {
      username: userDataFromToken.email,
      password: currentPassword,
      grant_type: 'password',
      client_id: process.env.NEXT_PUBLIC_AUTH_CLIENT_ID,
      responseType: 'token id_token',
      scope: 'offline_access',
    });

    // // get auth0 token
    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    const resetUserPasswordRes = await resetPassword(
      newPassword,
      access_token,
      userDataFromToken.sub,
    );

    if (resetUserPasswordRes.data.length === 0) {
      return res.status(200).json({ success: false, error: 'Reset password failed' });
    }

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Reset Profile password error', error);
    if (
      error instanceof AxiosError &&
      error.response?.data?.error === serverErrorsConstants.invalidGrant
    ) {
      return res.status(200).json({
        success: false,
        errorCode: serverErrorsConstants.invalidGrant,
        error: 'Incorrect password',
      });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
