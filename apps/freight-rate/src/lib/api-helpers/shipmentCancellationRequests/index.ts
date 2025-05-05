import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import {
  shipmentCancellationRequests,
  ShipmentCancellationRequestsInsert,
} from '@/server/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Fetches shipment cancellation requests by shipment ID.
 * @param shipmentId The ID of the shipment.
 * @returns The shipment cancellation request if found, otherwise undefined.
 **/
export const getShipmentCancellationRequestsByShipmentId = async (shipmentId: number) => {
  try {
    return await db.query.shipmentCancellationRequests.findFirst({
      where: eq(shipmentCancellationRequests.shipmentId, shipmentId),
    });
  } catch (error: any) {
    logger.error(
      `<getShipmentCancellationRequestsByShipmentId> with shipmentId - ${shipmentId}`,
      error,
    );
  }
};

/**
 * Deletes shipment cancellation requests by shipment ID.
 * @param shipmentId The ID of the shipment.
 * @returns The number of deleted rows.
 **/
export const insertShipmentCancellationRequest = async (
  body: ShipmentCancellationRequestsInsert,
) => {
  try {
    await db.insert(shipmentCancellationRequests).values(body).execute();
  } catch (error) {
    logger.error(`<insertShipmentCancellationRequest> error - ${JSON.stringify(error)}`, error);
  }
};
