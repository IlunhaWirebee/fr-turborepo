import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { Invoice, invoices } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

/**
 *
 * @param shipmentId number
 * @description Get all invoices by shipment id
 * @returns
 */
export const getInvoicesByShipmentId = async (
  shipmentId: number,
): Promise<Invoice[] | undefined> => {
  try {
    return db.query.invoices.findMany({
      where: eq(invoices.shipmentId, shipmentId),
    });
  } catch (error) {
    logger.error(`<getInvoicesByShipmentId> shipment id - ${shipmentId} error`, error);
    return;
  }
};
