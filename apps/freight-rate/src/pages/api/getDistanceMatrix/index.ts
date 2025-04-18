import { getLocationHelpers } from '@/lib/getLocationHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (request: NextApiRequest, response: NextApiResponse<any>) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { origin, destination } = request.body;
  const { getDistanceMatrix } = getLocationHelpers();

  try {
    const locationResponse = await getDistanceMatrix(origin, destination);

    return response.status(200).json({ status: true, locationResponse: locationResponse.data });
  } catch (error: any) {
    logger.error('Error', error);
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
