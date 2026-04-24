import { apiDrizzleHelpers } from '@/lib/apiDrizzleHelpers';
import { authHelpers } from '@/lib/authHelpers';
import { encryptString, fromBase64 } from '@/lib/helpers';
import { logger } from '@/lib/services/logsApiProvider';
import { buildQueryParams } from '@/lib/utils';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { email } = req.query;

    const { authMiddleware } = authHelpers();
    const { getLifetimeTokenByEmail } = apiDrizzleHelpers();

    const userData = await authMiddleware(req, res);

    if (userData?.isGodUser !== 'true') {
      return res.status(403).json({ error: 'Forbidden', success: false });
    }

    const publicKey = fromBase64(process.env.NEXT_PRIVATE_ENCRYPTING_PUBLIC_KEY || '');
    const lifetimeToken = await getLifetimeTokenByEmail(email as string, true);

    const stringToEncrypt = `email=${email}&lifetimeToken=${lifetimeToken}`;

    const hashedData = encryptString(stringToEncrypt, publicKey);

    const successfulPageUrl = `${
      process.env.NEXT_PUBLIC_API_ENDPOINT_URL
    }/email-confirmed?${buildQueryParams({
      token: hashedData,
    })}`;

    return res.status(200).json({
      success: true,
      link: successfulPageUrl,
    });
  } catch (error: any) {
    logger.error('error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
