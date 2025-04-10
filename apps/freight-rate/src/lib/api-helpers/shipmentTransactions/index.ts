import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { excludedStatuses } from '@/constants/dwolla';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { ShipmentTransaction, shipmentTransactions } from '@/server/db/schema';
import { and, eq, inArray, isNotNull, isNull, not, or } from 'drizzle-orm';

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
 * Get active and not refunded shipment transaction by transaction id
 * @param transactionId number
 * @returns ShipmentTransaction | undefined
 */
export const getActiveNotRefundedShipmentTransactionByTransactionId = async (
  transactionId: string,
): Promise<ShipmentTransaction | undefined> => {
  try {
    return db.query.shipmentTransactions.findFirst({
      where: and(
        eq(shipmentTransactions.transactionId, transactionId),
        or(isNull(shipmentTransactions.totalRefunded), eq(shipmentTransactions.totalRefunded, 0)),
        or(
          isNull(shipmentTransactions.status),
          not(inArray(shipmentTransactions.status, excludedStatuses)),
        ),
      ),
    });
  } catch (error: any) {
    logger.error(
      `<getActiveNotRefundedShipmentTransactionByTransactionId> transactionId - ${transactionId} error`,
      error,
    );
    return;
  }
};

/**
 * Get refunded transaction by transaction id
 * @param transactionId string
 * @returns ShipmentTransaction[] | undefined
 */
export const getRefundedTransactionByTransactionId = async (
  transactionId: string,
): Promise<ShipmentTransaction | undefined> => {
  try {
    return db.query.shipmentTransactions.findFirst({
      where: and(
        eq(shipmentTransactions.transactionId, transactionId),
        eq(shipmentTransactions.totalAmount, 0),
        isNotNull(shipmentTransactions.totalRefunded),
      ),
    });
  } catch (error: any) {
    logger.error(
      `<getPendingRefundTransactionsByTransactionId> transactionId - ${transactionId} error`,
      error,
    );
    return;
  }
};

/**
 * Update shipment transaction by transaction ID.
 * @param {string} transactionId - The ID of the shipment.
 * @param {Partial<Omit<ShipmentTransaction, 'id' | 'createdAt' | 'updatedAt'>>} values - The values to set.
 * @returns {Promise<void>}
 **/
export const updateShipmentTransactionById = async ({
  internalTransactionId,
  values,
}: {
  internalTransactionId: number;
  values: Partial<Omit<ShipmentTransaction, 'id' | 'createdAt' | 'updatedAt'>>;
}): Promise<void> => {
  try {
    await db
      .update(shipmentTransactions)
      .set({ ...values })
      .where(eq(shipmentTransactions.id, internalTransactionId));
  } catch (error: any) {
    logger.error(
      `<updateShipmentTransactionStatusByTransactionId> transaction ID ${internalTransactionId}, status - ${status} error`,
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

/**
 * Delete a shipment transaction by transaction ID.
 * @param {number} transactionId - The ID of the shipment transaction to delete.
 * @returns {Promise<void>}
 * */
export const deleteFRTransaction = async (transactionId: number) => {
  try {
    await db.delete(shipmentTransactions).where(eq(shipmentTransactions.id, transactionId));
  } catch (error: any) {
    logger.error(`<deleteFRTransaction> transaction id - ${transactionId} error`, error);
  }
};

/**
 * Unassign transaction from invoice by id
 * @param id number
 * @returns {Promise<void>}
 */
export const unassignTransactionFromInvoiceById = async (id: number) => {
  try {
    await db
      .update(shipmentTransactions)
      .set({
        taiInvoicePaymentLineItemId: null,
        isPaymentFromTai: false,
        totalAmountAppliedToInvoice: null,
        isAddedToTaiInvoice: false,
      })
      .where(eq(shipmentTransactions.id, id));
  } catch (error: any) {
    logger.error(`<unassignTransactionFromInvoice> transaction id - ${id} error`, error);
  }
};

export const createRefundTransaction = async ({
  shipmentTransaction,
  totalRefunded,
  refundedTransactionId,
  status = shipmentPaymentStatuses.refunded,
}) => {
  try {
    const { insertId } = await db.insert(shipmentTransactions).values({
      companyId: shipmentTransaction.companyId,
      shipmentId: shipmentTransaction.shipmentId,
      stripeCustomerId: shipmentTransaction.stripeCustomerId,
      method: shipmentTransaction.method,
      status,
      lastFour: shipmentTransaction.lastFour,
      cardType: shipmentTransaction.cardType,
      expMonth: shipmentTransaction.expMonth,
      expYear: shipmentTransaction.expYear,
      bankAccountType: shipmentTransaction.bankAccountType,
      bankAccountLast4: shipmentTransaction.bankAccountLast4,
      bankAccountName: shipmentTransaction.bankAccountName,
      totalAmount: 0,
      totalRefunded: totalRefunded,
      transactionId: refundedTransactionId,
      transactionDate: new Date().toISOString(),
    });

    await db
      .update(shipmentTransactions)
      .set({
        refundedTransactionInternalId: insertId,
      })
      .where(eq(shipmentTransactions.id, shipmentTransaction.id));
  } catch (error: any) {
    logger.error(`<createRefundTransaction> error`, error);
  }
};
