import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { createShiplifyLocation } from '@/lib/api-helpers/shiplify';
import { apiHelpers } from '@/lib/apiHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = apiHelpers();
    await authMiddleware(req, res);
    const { street_address, city, state, postal_code } = req.body;
    await createShiplifyLocation({
      location: {
        name: street_address + ' ' + city + ' test',
        street_address,
        city,
        state,
        postal_code,
      },
    });
    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Shiplify create locations error', { error });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
