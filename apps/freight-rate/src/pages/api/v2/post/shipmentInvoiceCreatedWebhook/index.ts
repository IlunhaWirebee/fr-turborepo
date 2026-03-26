import { TaiInvoice } from '@/@types/Shipments';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { initInvoiceCreationLogic } from '@/lib/api-helpers/invoices';
import { randomUUID } from 'crypto';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  const startedAt = Date.now();
  const syncRunId = randomUUID();

  try {
    const invoiceBody: TaiInvoice = req.body;
    const webhookRequestId =
      req.headers['x-request-id'] || req.headers['x-webhook-id'] || req.headers['x-delivery-id'];

    logger.info('<shipmentInvoiceCreatedWebhook> - received', {
      syncRunId,
      webhookRequestId,
      shipmentId: invoiceBody.shipmentId,
      invoiceId: invoiceBody.invoiceId,
      isRevision: invoiceBody.isRevision,
      createdAt: new Date().toISOString(),
      invoiceBody,
    });

    const { authorization } = req.headers;

    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    logger.info('<shipmentInvoiceCreatedWebhook> - delay before processing', {
      syncRunId,
      shipmentId: invoiceBody.shipmentId,
      invoiceId: invoiceBody.invoiceId,
      delayMs: 30000,
    });

    await new Promise((resolve) => setTimeout(resolve, 30_000));
    await initInvoiceCreationLogic(invoiceBody, {
      syncRunId,
      source: 'shipment_invoice_created_webhook',
    });

    logger.info('<shipmentInvoiceCreatedWebhook> - completed', {
      syncRunId,
      webhookRequestId,
      shipmentId: invoiceBody.shipmentId,
      invoiceId: invoiceBody.invoiceId,
      durationMs: Date.now() - startedAt,
    });

    return res.status(200).json({
      success: true,
      message: 'Invoice is fully paid',
    });
  } catch (error: any) {
    logger.error('Error processing invoice creation webhook', {
      syncRunId,
      durationMs: Date.now() - startedAt,
      errorMessage: error?.message,
      error,
    });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
