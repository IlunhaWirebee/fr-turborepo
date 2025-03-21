import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { createHmac } from 'crypto';
import { getRawBody } from '@/lib/hubspotApiHelpers';
import { secureCompare } from '@/lib/helpers';
import {
  getInternalShiplifyLocationByShiplifyId,
  updateInternalShiplifyLocationById,
} from '@/lib/api-helpers/shiplifyLocations';
import { ShiplifyLocation, ShiplifyLocationResponse } from '@/@types/shiplify';
import { prepareShiplifyLocationResponse } from '@/lib/api-helpers/shiplify';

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

    const apiSecret = process.env.NEXT_PRIVATE_SHIPLIFY_API_SECRET;

    if (!apiSecret) {
      logger.error('Shiplify update webhook error', { error: 'API Secret not configured' });
      return res.status(500).send('API Secret not configured');
    }

    // Collect the raw request body as a Buffer
    const rawBody = await getRawBody(req);
    let rawBodyString = rawBody.toString('utf8');

    // Create HMAC digest using the raw body and your API secret
    const hmac = createHmac('sha1', apiSecret.trim());
    hmac.update(rawBodyString);
    const digest = hmac.digest('hex');
    const calculatedSignature = `sha1=${digest}`;

    const isCorrectSignatures = secureCompare(signatureFromHeader as string, calculatedSignature);

    if (!isCorrectSignatures) {
      logger.error('Shiplify update webhook error', { error: 'Invalid signature' });
      return res.status(400).send('Invalid signature');
    }
    const data: ShiplifyLocationResponse = JSON.parse(rawBody.toString('utf8'));
    logger.info('Shiplify update webhook data', { data });

    if (!data.id) {
      logger.error('Shiplify update webhook error', { error: 'Invalid data' });
      return res.status(200);
    }

    const internalShiplifyLocation = await getInternalShiplifyLocationByShiplifyId(data.id);
    const preparedLocation = prepareShiplifyLocationResponse(data);
    updateInternalShiplifyLocationById({
      id: internalShiplifyLocation.id,
      values: preparedLocation as Partial<ShiplifyLocation>,
    });
    logger.info(`Shiplify location ${data.id} successfully updated`);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Shiplify update webhook error', { error });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
