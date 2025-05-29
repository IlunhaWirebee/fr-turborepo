import { serverErrorsConstants } from '@/constants/server';
import { authHelpers } from '@/lib/authHelpers';
import { AxiosError } from 'axios';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { getAuth0Token, resetPassword, authMiddleware } = authHelpers();
    const { currentPassword, newPassword } = req.body;

    const userDataFromToken: any = await authMiddleware(req, res);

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
