import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { createHmac, timingSafeEqual } from 'crypto';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    logger.info('Shiplify update webhook headers', { headers: req.headers });

    const signatureFromHeader = req.headers['x-shiplify-signature'];

    if (!signatureFromHeader) {
      return res.status(400).send('Missing signature');
    }

    const apiSecret = process.env.NEXT_PRIVATE_SHIPLIFY_API_KEY;

    if (!apiSecret) {
      logger.error('Shiplify update webhook error', { error: 'API Secret not configured' });
      return res.status(500).send('API Secret not configured');
    }

    // Collect the raw request body as a Buffer
    const rawBody = await getRawBody(req);
    let rawBodyString = rawBody.toString('utf8');
    const rawBodyMinified = JSON.stringify(JSON.parse(rawBodyString));

    // Create HMAC digest using the raw body and your API secret
    const hmac = createHmac('sha1', apiSecret.trim());
    hmac.update(rawBodyMinified);
    const digest = hmac.digest('hex');
    const calculatedSignature = `sha1=${digest}`;

    const isCorrectSignatures = secureCompare(signatureFromHeader as string, calculatedSignature);

    if (!isCorrectSignatures) {
      logger.error('Shiplify update webhook error', { error: 'Invalid signature' });
      return res.status(400).send('Invalid signature');
    }
    const data = JSON.parse(rawBody.toString('utf8'));
    logger.info('Shiplify update webhook data', { data });

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Shiplify update webhook error', { error });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

export async function getRawBody(req: NextApiRequest): Promise<any> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    // Convert string chunks to Buffer if needed
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf8'));
  }
  return Buffer.concat(chunks as any);
}

/**
 * Performs a timing-safe comparison of two strings to prevent timing attacks
 * @param a - First string to compare
 * @param b - Second string to compare
 * @returns boolean indicating if the strings are equal
 */
function secureCompare(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);

  if (bufferA.length !== bufferB.length) {
    logger.error('Shiplify update webhook error', { error: 'Invalid signature length' });
    return false;
  }

  return timingSafeEqual(new Uint8Array(bufferA), new Uint8Array(bufferB));
}
