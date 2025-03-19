import { getLocationHelpers } from '@/lib/getLocationHelpers';
import { logger } from '@/lib/services/logsApiProvider';

export default async (request, response) => {
  if (request.method !== 'POST') {
    return response.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { lat, lng } = request.body;
  const { getGeocodingDataByLatLng, getZipCode } = getLocationHelpers();

  try {
    const geocodingResponse = await getGeocodingDataByLatLng(lat, lng);

    const zipCode = getZipCode(geocodingResponse.data);

    return response.status(200).json({ status: true, zipCode: zipCode });
  } catch (error: any) {
    logger.error('Error', error);
    return response.status(500).json({ error: 'An error occurred', success: false });
  }
};
