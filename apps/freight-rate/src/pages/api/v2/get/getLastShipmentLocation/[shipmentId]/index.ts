import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { getTaiShipmentLocationHistory } = taiApiHelpers();
  const { authMiddleware } = authHelpers();

  try {
    await authMiddleware(req, res);

    const { shipmentId } = req.query;

    const shipmentLocationHistory = await getTaiShipmentLocationHistory(shipmentId as string);

    const { locationHistory, lastLocation } = shipmentLocationHistory;

    const lastLocationUpdate = locationHistory[0]?.locationDateTime;

    if (!locationHistory?.length) {
      return res.status(200).json({ success: false, locationData: null });
    }

    if ('latitude' in shipmentLocationHistory && 'longitude' in shipmentLocationHistory) {
      const { latitude, longitude } = shipmentLocationHistory;
      return res.status(200).json({
        success: true,
        locationData: {
          latitude,
          longitude,
          lastLocationUpdate: lastLocationUpdate ? lastLocationUpdate : null,
          lastLocation,
        },
        locationHistory: locationHistory.reverse(),
      });
    }

    let locationResponse: any = null;
    const locationHistoryHasData = locationHistory.some((locationHistoryItem) => {
      if ('latitude' in locationHistoryItem && 'longitude' in locationHistoryItem) {
        const { latitude, longitude, locationDateTime, locationString } = locationHistoryItem;
        locationResponse = {
          locationData: {
            latitude,
            longitude,
            lastLocationUpdate: locationDateTime,
            lastLocation: locationString,
          },
          locationHistory: locationHistory.reverse(),
        };
        return true;
      }
    });
    if (locationHistoryHasData) {
      return res.status(200).json({ success: true, ...locationResponse });
    }

    return res.status(200).json({
      success: false,
      locationData: null,
    });
  } catch (error: any) {
    logger.error('Get last shipment location error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
