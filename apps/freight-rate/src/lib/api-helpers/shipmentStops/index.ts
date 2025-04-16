import { db } from '@/server/db';
import { eq } from 'drizzle-orm';
import { shipmentStops } from '@/server/db/schema';
import { logger } from '@/lib/services/logsApiProvider';
import { TaiShipmentStop } from '@/@types/TAI';

/**
 *  Update shipment stops
 *  @description This function updates the shipment stops in the database.
 *  It first deletes the existing stops for the given shipment ID and then inserts the new stops.
 *  If no stops are provided, it does nothing.
 *  @param {number} shipmentId - The ID of the shipment to update stops for.
 *  @param {TaiShipmentStop[]} stops - An array of stops to be associated with the shipment.
 *  @returns {Promise<void>} - A promise that resolves when the operation is complete.
 * @returns
 */
export const updateShipmentStops = async (shipmentId: number, stops: TaiShipmentStop[]) => {
  try {
    await db.delete(shipmentStops).where(eq(shipmentStops.shipmentId, shipmentId));
    const newStops = stops.map((stop) => {
      return { shipmentId, ...stop };
    });
    await db.insert(shipmentStops).values(newStops);
  } catch (error) {
    logger.error(`<updateShipmentStops> ${shipmentId}; stops - ${JSON.stringify(stops)}`, error);
  }
};
