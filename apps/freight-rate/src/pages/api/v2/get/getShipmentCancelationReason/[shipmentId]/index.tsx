import { Auth0_TokenUserData } from '@/@types/main';
import { db } from '@/server/db';
import { shipmentCancellationRequests } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;
    const { shipmentId } = req.query;

    const response = await db
      .select()
      .from(shipmentCancellationRequests)
      .where(
        and(
          eq(shipmentCancellationRequests.shipmentId, parseInt(shipmentId as string)),
          eq(shipmentCancellationRequests.companyId, companyId),
        ),
      );

    if (response.length === 0) {
      return res.status(200).json({ message: 'Shipment not found', success: false, reason: null });
    }

    return res.status(200).json({ success: true, reason: response[0].reason });
  } catch (error: any) {
    logger.error('Get shipment cancelation request error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
