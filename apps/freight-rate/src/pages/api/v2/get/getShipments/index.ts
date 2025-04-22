import { Auth0_TokenUserData } from '@/@types/main';
import {
  getShipmentsListWithCorrectPaymentStatuses,
  getShipmentsListWithStops,
} from '@/lib/api-helpers/shipments';
import { db } from '@/server/db';
import { shipments } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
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

    const shipmentsList = await db.query.shipments.findMany({
      with: {
        itemCatalog: {
          columns: {
            packaging: true,
            quantity: true,
            weight: true,
          },
        },
        shipmentStops: {
          columns: {
            city: true,
            state: true,
            zipCode: true,
            stopType: true,
          },
        },
        shipmentsDocuments: {
          columns: {
            attachmentType: true,
            attachmentUrl: true,
          },
        },
        transactions: true,
        extraCharges: true,
      },
      where: eq(shipments.companyId, companyId),
    });

    const shipmentsListWithCorrectPaymentStatus =
      getShipmentsListWithCorrectPaymentStatuses(shipmentsList);

    const listWithStops = getShipmentsListWithStops(shipmentsListWithCorrectPaymentStatus);

    const sortedShipmentsList = listWithStops.sort((a, b) => {
      if (!a?.shipmentId || !b?.shipmentId) {
        return 0;
      }
      return b.shipmentId - a.shipmentId;
    });

    return res.status(200).json({ success: true, shipmentsList: sortedShipmentsList });
  } catch (error: any) {
    logger.error('Get shipments error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
