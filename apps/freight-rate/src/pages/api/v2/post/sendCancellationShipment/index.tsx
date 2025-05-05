import { Auth0_TokenUserData } from '@/@types/main';
import {
  shipmentPaymentStatuses,
  shipmentStatuses,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { getShipmentByShipmentId } from '@/lib/api-helpers/shipments';
import { authHelpers } from '@/lib/authHelpers';
import { updateShipment } from '@/lib/api-helpers/shipmentTransactions';
import { insertShipmentCancellationRequest } from '@/lib/api-helpers/shipmentCancellationRequests';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { shipmentId, reason, havePaidTransactions } = req.body;

    if (!shipmentId || !reason) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = authHelpers();
    const { sendShipmentCancellationEmail } = sendEmailHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;
    const staffId = userData.staffId;
    const auth0UserId = userData.sub;

    const email = userData.email;

    const shipment = await getShipmentByShipmentId(shipmentId);

    if (shipment?.companyId !== companyId && userData?.isGodUser !== 'true') {
      return res.status(404).json({ error: `'An error occurred`, success: false });
    }

    await sendShipmentCancellationEmail(email, shipmentId, reason);
    await updateShipment({
      shipmentId,
      body: {
        status: shipmentStatuses.pendingCancellation,
        paymentStatus: havePaidTransactions
          ? shipmentPaymentStatuses.paid
          : shipmentPaymentStatuses.unpaid,
      },
    });

    await insertShipmentCancellationRequest({
      companyId,
      staffId,
      auth0UserId,
      shipmentId,
      reason,
    });

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Send shipment cancelation error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
