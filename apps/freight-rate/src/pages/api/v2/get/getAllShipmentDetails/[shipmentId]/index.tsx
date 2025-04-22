import { Auth0_TokenUserData } from '@/@types/main';
import {
  getActualShipmentStatus,
  getAllShipmentDetailsByShipmentId,
  getShipmentPaymentStatusFromTransactions,
} from '@/lib/api-helpers/shipments';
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

    const shipmentDetailsResponse = await getAllShipmentDetailsByShipmentId(
      parseInt(shipmentId as string),
    );

    if (!shipmentDetailsResponse) {
      return res.status(404).json({ error: 'Shipment not found', success: false });
    }
    if (shipmentDetailsResponse.companyId !== companyId && userData?.isGodUser !== 'true') {
      return res.status(404).json({ error: `'An error occurred`, success: false });
    }
    const shipmentPaymentStatus = shipmentDetailsResponse.paymentStatus
      ? shipmentDetailsResponse.paymentStatus
      : getShipmentPaymentStatusFromTransactions(shipmentDetailsResponse);
    const status = getActualShipmentStatus(shipmentDetailsResponse);

    return res.status(200).json({
      success: true,
      shipmentDetails: {
        ...shipmentDetailsResponse,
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
