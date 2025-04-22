import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { email } = req.body;

  try {
    const { getAuth0UsersByEmail, getAuth0Token, resetPasswordByEmail } = authHelpers();
    // get auth0 token
    const tokenResponse = await getAuth0Token();
    const { access_token } = tokenResponse.data;

    // Check if the email exists in the database
    const userEmailsResponse = await getAuth0UsersByEmail(email, access_token);

    if (userEmailsResponse.data.length === 0) {
      return res.status(200).json({ error: 'User email not found', success: false });
    }

    // reset user password

    await resetPasswordByEmail(email);

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error(`<resetPassword> ${email} Error`, error);
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
