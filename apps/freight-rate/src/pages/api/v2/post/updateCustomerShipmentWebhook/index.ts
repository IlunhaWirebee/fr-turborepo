import { TaiShipmentResponse } from '@/@types/TAI';
import { runInvoicesAndPaymentsSync } from '@/lib/api-helpers/shipments';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { initInternalShipmentUpdate } from '@/lib/api-helpers/shipments/updateShipmentTaiWebhook';
import { randomUUID } from 'crypto';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const startedAt = Date.now();
    const syncRunId = randomUUID();
    const shipmentBody: TaiShipmentResponse = req.body;
    logger.info(`<updateShipmentWebhook> ${shipmentBody.shipmentId} body:`, {
      shipmentBody: JSON.stringify(shipmentBody),
    });

    const { authorization } = req.headers;

    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    await initInternalShipmentUpdate(shipmentBody);

    logger.info('<updateShipmentWebhook> - shipment updated successfully', {
      shipmentId: shipmentBody.shipmentId,
    });
    // sync invoices if payment status is awaiting payment
    // in case of shipment already has payment in tai - create
    // payment in FR system and sync invoices
    await runInvoicesAndPaymentsSync(shipmentBody.shipmentId, true, {
      syncRunId,
      source: 'update_customer_shipment_webhook',
    });

    logger.info('<updateShipmentWebhook> - sync completed', {
      syncRunId,
      shipmentId: shipmentBody.shipmentId,
      durationMs: Date.now() - startedAt,
    });

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error(`<updateShipmentWebhook> - error`, {
      error: JSON.stringify(error),
      body: req.body,
    });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
