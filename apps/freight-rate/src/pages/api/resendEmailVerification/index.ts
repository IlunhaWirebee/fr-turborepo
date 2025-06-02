import { apiDrizzleHelpers } from '@/lib/apiDrizzleHelpers';
import { encryptString, fromBase64 } from '@/lib/helpers';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { buildQueryParams } from '@/lib/utils';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { email, refreshToken } = request.body;
  const { sendEmailVerification } = sendEmailHelpers();
  const { getLifetimeTokenByEmail, setLifetimeTokenAsResentByEmail } = apiDrizzleHelpers();
  try {
    const publicKey = fromBase64(process.env.NEXT_PRIVATE_ENCRYPTING_PUBLIC_KEY || '');

    const lifetimeToken = await getLifetimeTokenByEmail(email);

    if (!lifetimeToken) {
      return response.status(200).json({ success: false });
    }

    const stringToEncrypt = `email=${email}&lifetimeToken=${lifetimeToken}`;

    const hashedData = encryptString(stringToEncrypt, publicKey);

    //generate url
    const successfulPageUrl = `${
      process.env.NEXT_PUBLIC_API_ENDPOINT_URL
    }/email-confirmed?${buildQueryParams({
      refresh_token: refreshToken,
      token: hashedData,
    })}`;

    await Promise.all([
      sendEmailVerification(email, successfulPageUrl),
      setLifetimeTokenAsResentByEmail(email),
    ]);

    logger.info('Verification email sent 2', { email });

    return response.status(200).json({ success: true });
  } catch (error: any) {
    logger.error(`<resendEmailVerification> email: ${email}, error`, error);
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
