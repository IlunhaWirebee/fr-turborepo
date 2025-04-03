import { excludedStatuses } from '@/constants/dwolla';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { ShipmentTransaction, shipmentTransactions } from '@/server/db/schema';
import { and, eq, inArray, isNull, not, or } from 'drizzle-orm';

/**
 * Get shipment transaction by transaction id
 * @param transactionId string
 * @returns ShipmentTransaction | undefined
 */
export const getShipmentTransactionByTransactionId = async (
  transactionId: string,
): Promise<ShipmentTransaction | undefined> => {
  try {
    return db.query.shipmentTransactions.findFirst({
      where: eq(shipmentTransactions.transactionId, transactionId),
    });
  } catch (error: any) {
    logger.error(
      `<getShipmentTransactionByTransactionId> transaction id - ${transactionId} error`,
      error,
    );
    return;
  }
};

/**
 * Get shipment pending transactions by shipment id
 * @param shipmentId number
 * @returns ShipmentTransaction[] | undefined
 */
export const getShipmentPendingTransactionsByShipmentId = async (
  shipmentId: number,
): Promise<ShipmentTransaction[] | undefined> => {
  try {
    return db.query.shipmentTransactions.findMany({
      where: and(
        eq(shipmentTransactions.shipmentId, shipmentId),
        eq(shipmentTransactions.status, StripeTransactionStatuses.Pending),
      ),
    });
  } catch (error: any) {
    logger.error(
      `<getShipmentPendingTransactionsByShipmentId> shipment id - ${shipmentId} error`,
      error,
    );
    return;
  }
};
/**
 * Get shipment transactions by shipment id
 * @param shipmentId string
 * @returns ShipmentTransaction[] | undefined
 */
export const getAllShipmentTransactionsByShipmentId = async ({
  shipmentId,
}: {
  shipmentId: number;
}): Promise<ShipmentTransaction[] | undefined> => {
  try {
    return db.query.shipmentTransactions.findMany({
      where: eq(shipmentTransactions.shipmentId, shipmentId),
    });
  } catch (error: any) {
    logger.error(
      `<getAllShipmentTransactionsByShipmentId> shipmentId - ${shipmentId} error`,
      error,
    );
    return;
  }
};

/**
 * Get active shipment transaction by shipment id
 * @param shipmentId number
 * @returns ShipmentTransaction | undefined
 */
export const getActiveShipmentTransactionsByShipmentId = async (
  shipmentId: number,
): Promise<ShipmentTransaction[] | undefined> => {
  try {
    return db.query.shipmentTransactions.findMany({
      where: and(
        eq(shipmentTransactions.shipmentId, shipmentId),
        or(
          isNull(shipmentTransactions.status),
          not(inArray(shipmentTransactions.status, excludedStatuses)),
        ),
      ),
    });
  } catch (error: any) {
    logger.error(
      `<getActiveShipmentTransactionsByShipmentId> shipment id - ${shipmentId} error`,
      error,
    );
    return;
  }
};

/**
 * Update the status of a shipment transaction by transaction ID.
 * @param {string} transactionId - The ID of the shipment.
 * @param {string} status - The status to set.
 * @returns {Promise<void>}
 **/
export const updateShipmentTransactionStatusByTransactionId = async ({
  transactionId,
  status,
}: {
  transactionId: string;
  status: string;
}): Promise<void> => {
  try {
    await db
      .update(shipmentTransactions)
      .set({ status })
      .where(eq(shipmentTransactions.transactionId, transactionId));
  } catch (error: any) {
    logger.error(
      `<updateShipmentTransactionStatusByTransactionId> transaction ID ${transactionId}, status - ${status} error`,
      error,
    );
  }
};

/**
 * Get all shipment transactions not added to invoice by shipment id
 * @param shipmentId number
 * @returns ShipmentTransaction[] | undefined
 */
export const getAllShipmentTransactionsNotAddedToInvoiceByShipmentId = ({
  shipmentId,
}: {
  shipmentId: number;
}): Promise<ShipmentTransaction[] | undefined> => {
  try {
    return db
      .select()
      .from(shipmentTransactions)
      .where(
        and(
          eq(shipmentTransactions.shipmentId, shipmentId),
          eq(shipmentTransactions.isAddedToTaiInvoice, false),
          or(
            isNull(shipmentTransactions.status),
            not(inArray(shipmentTransactions.status, excludedStatuses)),
          ),
        ),
      );
  } catch (error: any) {
    logger.error(
      `<getAllShipmentTransactionsNotAddedToInvoiceByShipmentId> shipment id - ${shipmentId} error`,
      error,
    );
    return;
  }
};
