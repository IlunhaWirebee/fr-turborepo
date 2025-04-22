import { TaiInvoice } from '@/@types/Shipments';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { initInvoiceCreationLogic } from '@/lib/api-helpers/invoices';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const invoiceBody: TaiInvoice = req.body;
    logger.info('Create invoice body', { invoiceBody });

    const { authorization } = req.headers;

    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    await new Promise((resolve) => setTimeout(resolve, 30_000));
    initInvoiceCreationLogic(invoiceBody);

    return res.status(200).json({
      success: true,
      massage: 'Invoice is fully paid',
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
