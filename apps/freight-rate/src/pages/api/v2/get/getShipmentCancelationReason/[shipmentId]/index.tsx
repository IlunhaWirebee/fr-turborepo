import { Auth0_TokenUserData } from '@/@types/main';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { getShipmentCancellationRequestsByShipmentId } from '@/lib/api-helpers/shipmentCancellationRequests';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const { shipmentId } = req.query;

    const response = await getShipmentCancellationRequestsByShipmentId(
      parseInt(shipmentId as string),
    );

    if (!response) {
      return res.status(200).json({ message: 'Shipment not found', success: false, reason: null });
    }

    return res.status(200).json({ success: true, reason: response.reason });
  } catch (error: any) {
    logger.error('Get shipment cancellation request error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
