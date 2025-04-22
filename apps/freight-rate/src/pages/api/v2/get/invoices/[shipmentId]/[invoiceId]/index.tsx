import { Auth0_TokenUserData } from '@/@types/main';
import { db } from '@/server/db';
import { invoices, shipments } from '@/server/db/schema';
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
    const { shipmentId, invoiceId } = req.query;

    if (!shipmentId || !invoiceId) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const [shipmentDetailsResponse, invoiceData] = await Promise.all([
      db.query.shipments.findMany({
        with: {
          itemCatalog: true,
          shipmentsDocuments: {
            columns: {
              attachmentType: true,
              attachmentUrl: true,
              createdAt: true,
            },
          },
          shipmentStops: true,
          transactions: true,
        },
        where: eq(shipments.shipmentId, Number(shipmentId)),
      }),
      db
        .select()
        .from(invoices)
        .where(eq(invoices.invoiceId, parseInt(invoiceId as string))),
    ]);

    if (shipmentDetailsResponse.length === 0) {
      return res.status(404).json({ error: 'Shipment not found', success: false });
    }
    if (shipmentDetailsResponse[0].companyId !== companyId) {
      return res.status(404).json({ error: `'An error occurred`, success: false });
    }

    return res.status(200).json({
      success: true,
      invoiceData: invoiceData[0],
      shipmentDetails: shipmentDetailsResponse[0],
    });
  } catch (error: any) {
    logger.error('Get invoice error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
