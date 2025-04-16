import { Auth0_TokenUserData } from '@/@types/main';
import {
  getActualShipmentStatus,
  getShipmentPaymentStatusFromTransactions,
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
    const { shipmentId } = req.query;

    const shipmentDetailsResponse = await db.query.shipments.findMany({
      with: {
        itemCatalog: true,
        shipmentsDocuments: {
          columns: {
            attachmentType: true,
            attachmentUrl: true,
            createdAt: true,
          },
        },
        shipmentStops: {
          columns: {
            companyName: true,
            stopType: true,
            city: true,
            state: true,
            zipCode: true,
            streetAddress: true,
            streetAddressTwo: true,
            estimatedReadyDateTime: true,
            estimatedCloseDateTime: true,
          },
        },
        extraCharges: {
          columns: {
            id: true,
            additionalCharge: true,
            status: true,
            type: true,
            createdFromBackOfficeShipmentCreation: true,
          },
        },
        transactions: true,
      },
      where: eq(shipments.shipmentId, Number(shipmentId)),
    });

    if (shipmentDetailsResponse.length === 0) {
      return res.status(404).json({ error: 'Shipment not found', success: false });
    }
    if (shipmentDetailsResponse[0].companyId !== companyId && userData?.isGodUser !== 'true') {
      return res.status(404).json({ error: `'An error occurred`, success: false });
    }
    const shipmentPaymentStatus = shipmentDetailsResponse[0].paymentStatus
      ? shipmentDetailsResponse[0].paymentStatus
      : getShipmentPaymentStatusFromTransactions(shipmentDetailsResponse[0]);
    const status = getActualShipmentStatus(shipmentDetailsResponse[0]);

    return res.status(200).json({
      success: true,
      shipmentDetails: {
        ...shipmentDetailsResponse[0],
        paymentStatus: shipmentPaymentStatus,
        status,
      },
    });
  } catch (error: any) {
    logger.error('Get all shipment details error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
