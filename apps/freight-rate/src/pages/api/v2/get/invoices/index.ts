import { Auth0_TokenUserData } from '@/@types/main';
import { db } from '@/server/db';
import { invoices } from '@/server/db/schema';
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

    const invoicesListWithAllDocs = await db.query.invoices.findMany({
      with: {
        invoiceDocument: {
          columns: {
            attachmentType: true,
            attachmentUrl: true,
          },
        },
      },
      where: and(eq(invoices.companyId, companyId)),
    });

    const invoicesList = invoicesListWithAllDocs.map((invoice) => {
      const invoiceDocument = invoice.invoiceDocument.find(
        (doc) => doc.attachmentType === 'Invoice',
      );

      return {
        ...invoice,
        invoiceDocument,
      };
    });

    const sortedInvoicesList = invoicesList.sort((a, b) => {
      if (!a?.shipmentId || !b?.shipmentId) {
        return 0;
      }
      return b.shipmentId - a.shipmentId;
    });

    return res.status(200).json({ success: true, invoicesList: sortedInvoicesList });
  } catch (error: any) {
    logger.error('Get invoices error', error);
    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
