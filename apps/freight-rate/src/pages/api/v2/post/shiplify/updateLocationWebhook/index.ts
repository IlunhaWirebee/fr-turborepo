import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { createHmac } from 'crypto';
import { getRawBody } from '@/lib/hubspotApiHelpers';
import { secureCompare } from '@/lib/helpers';
import {
  getInternalShiplifyLocationByShiplifyId,
  updateInternalShiplifyLocationById,
} from '@/lib/api-helpers/shiplifyLocations';
import { ShiplifyLocationResponse } from '@/@types/shiplify';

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
    logger.info('Shiplify update webhook data', { data: JSON.stringify(data) });

    if (!data.id) {
      logger.error('Shiplify update webhook error', { error: 'Invalid data' });
      return res.status(200);
    }

    const internalShiplifyLocation = await getInternalShiplifyLocationByShiplifyId(data.id);

    await updateInternalShiplifyLocationById({
      id: internalShiplifyLocation.id,
      values: {
        tariffItemsConfidence: (data?.tariff_items?.confidence as any) || '',
        tariffItemsShipperCodes: data?.tariff_items?.shipper?.codes || [],
        tariffItemsConsigneeCodes: data?.tariff_items?.consignee?.codes || [],
        locationTypesConfidence: (data?.location_types?.confidence as any) || '',
        locationTypes: data?.location_types?.values || [],
        dockAccessConfidence:
          data?.dock_access && 'confidence' in data.dock_access
            ? (data.dock_access.confidence as any)
            : '',
        forkliftConfidence:
          data?.forklift && 'confidence' in data.forklift ? (data.forklift.confidence as any) : '',
        dockAccess: data?.dock_access && 'value' in data.dock_access ? data.dock_access.value : '',
        forklift: data?.forklift && 'value' in data.forklift ? data.forklift.value : '',
      },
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
