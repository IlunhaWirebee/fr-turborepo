import { Auth0_TokenUserData } from '@/@types/main';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { authHelpers } from '@/lib/authHelpers';
import { getAllShipmentDetailsByShipmentId } from '@/lib/api-helpers/shipments';
import { getInvoiceByInvoiceId } from '@/lib/api-helpers/invoices';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { authMiddleware } = authHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;
    const { shipmentId, invoiceId } = req.query;

    if (!shipmentId || !invoiceId) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const [shipmentDetailsResponse, invoiceData] = await Promise.all([
      getAllShipmentDetailsByShipmentId(parseInt(shipmentId as string)),
      getInvoiceByInvoiceId(parseInt(invoiceId as string)),
    ]);

    if (!shipmentDetailsResponse) {
      return res.status(404).json({ error: 'Shipment not found', success: false });
    }
    if (shipmentDetailsResponse.companyId !== companyId) {
      return res.status(404).json({ error: `'An error occurred`, success: false });
    }

    return res.status(200).json({
      success: true,
      invoiceData: invoiceData,
      shipmentDetails: shipmentDetailsResponse,
    });
  } catch (error: any) {
    logger.error('Get invoice error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
