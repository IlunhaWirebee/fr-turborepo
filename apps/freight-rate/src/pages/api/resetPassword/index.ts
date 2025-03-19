import axios from 'axios';
import { authHelpers } from '@/lib/authHelpers';
import { logger } from '@/lib/services/logsApiProvider';

export default async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const { email } = req.body;

  try {
    const { getAuth0UsersByEmail, getAuth0Token } = authHelpers();
    // get auth0 token
    const tokenResponse = await getAuth0Token();
    const { access_token } = tokenResponse.data;

    // Check if the email exists in the database
    const userEmailsResponse = await getAuth0UsersByEmail(email, access_token);

    if (userEmailsResponse.data.length === 0) {
      return res.status(200).json({ error: 'User email not found', success: false });
    }

    // reset user password

    var options = {
      method: 'POST',
      url: `https://${process.env.NEXT_PUBLIC_AUTH_DOMAIN}/dbconnections/change_password`,
      headers: { 'content-type': 'application/json' },
      data: {
        client_id: `${process.env.NEXT_PUBLIC_AUTH_API_CLIENT_ID}`,
        email,
        connection: 'main',
      },
    };

    axios
      .request(options)
      .then(function (response) {})
      .catch(function (error) {
        logger.error('change_password error', error);
      });

    return res.status(200).json({ success: true });
  } catch (error: any) {
    logger.error('Error', error);
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
