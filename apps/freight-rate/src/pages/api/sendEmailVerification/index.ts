import { apiDrizzleHelpers } from '@/lib/apiDrizzleHelpers';
import { encryptString, fromBase64 } from '@/lib/helpers';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { buildQueryParams } from '@/lib/utils';
import { signUpEmailToken } from '@/server/db/schema';
import crypto from 'crypto';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { email, userTokens } = request.body;
  const { sendEmailVerification } = sendEmailHelpers();
  const { saveLifetimeToken } = apiDrizzleHelpers();
  try {
    // hash email
    const publicKey = fromBase64(process.env.NEXT_PRIVATE_ENCRYPTING_PUBLIC_KEY || '');
    const lifetimeToken = crypto.randomBytes(16).toString('hex');

    const stringToEncrypt = `email=${email}&lifetimeToken=${lifetimeToken}`;

    const hashedData = encryptString(stringToEncrypt, publicKey);

    //generate url
    const successfulPageUrl = `${
      process.env.NEXT_PUBLIC_API_ENDPOINT_URL
    }/email-confirmed?${buildQueryParams({
      refresh_token: userTokens.refresh_token,
      token: hashedData,
    })}`;
    await Promise.all([
      saveLifetimeToken(email, lifetimeToken, signUpEmailToken),
      sendEmailVerification(email, successfulPageUrl),
    ]);
    logger.info('Verification email sent', { email });

    return response.status(200).json({ success: true });
  } catch (error: any) {
    logger.error(`<sendEmailVerification> email: ${email}, error`, error);
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
