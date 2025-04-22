import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { email } = req.body;

  try {
    const { getAuth0Token, getAuth0UsersByEmail } = authHelpers();

    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    // Check if the email exists in the database
    const userEmailsResponse = await getAuth0UsersByEmail(email, access_token);

    if (userEmailsResponse.data.length > 0) {
      // User exists
      return res.status(200).json({
        error: `User with email ${email} exists in the database`,
        success: true,
        emailVerified: userEmailsResponse.data[0].email_verified,
      });
    }

    // User doesn't exist
    return res.status(200).json({ success: false });
  } catch (error: any) {
    logger.error(`Validate Existing User Email ${email} error`, error);
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
