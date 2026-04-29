import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { QuickBooksPayment, QuickBooksPaymentInsert, quickBooksPayments } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';

/**
 * Creates a new internal QuickBooks bill payment in the database.
 * @param billPayment The QuickBooks bill payment data to insert.
 * @returns The ID of the newly created QuickBooks bill payment, or undefined if an error occurred.
 */
export const createInternalQBBillPayment = async (
  billPayment: QuickBooksPaymentInsert,
): Promise<number | undefined> => {
  try {
    const { insertId } = await db.insert(quickBooksPayments).values(billPayment);
    return parseInt(insertId, 10);
  } catch (error) {
    logger.error(`<createInternalBillPayment> - error`, { error });
  }
};

/**
 * Updates an existing internal QuickBooks bill payment in the database.
 * @param id The ID of the QuickBooks bill payment to update.
 * @param billPayment The partial QuickBooks bill payment data to update.
 */
export const updateInternalQBBillPayment = async (
  id: number,
  billPayment: Partial<QuickBooksPayment>,
): Promise<void> => {
  try {
    await db.update(quickBooksPayments).set(billPayment).where(eq(quickBooksPayments.id, id));
  } catch (error) {
    logger.error(`<updateInternalQBBillPayment> - error`, { error });
  }
};

/**
 * Fetches an internal QuickBooks bill payment from the database using the TAI bill payment ID.
 * @param taiBillPaymentId The TAI bill payment ID to search for.
 * @returns The QuickBooks bill payment object if found, otherwise undefined.
 */
export const getQBPaymentByTaiBillPaymentId = async (
  taiBillPaymentId: number,
): Promise<QuickBooksPayment | undefined> => {
  try {
    return await db.query.quickBooksPayments.findFirst({
      where: eq(quickBooksPayments.taiBillPaymentId, taiBillPaymentId),
    });
  } catch (error) {
    logger.error(`<getQBPaymentByTaiBillPaymentId> - error`, { error: JSON.stringify(error) });
  }
};

/**
 * Fetches an internal QuickBooks bill payment from the database using the QuickBooks payment ID and internal bill ID.
 * @param qbPaymentId The QuickBooks payment ID to search for.
 * @param billId The internal bill ID to search for.
 * @returns The QuickBooks bill payment object if found, otherwise undefined.
 */
export const getQBPaymentByQBIdAndInternalBillId = async (
  qbPaymentId: string,
  billId: number,
): Promise<QuickBooksPayment | undefined> => {
  try {
    return await db.query.quickBooksPayments.findFirst({
      where: and(
        eq(quickBooksPayments.qbPaymentId, qbPaymentId),
        eq(quickBooksPayments.billId, billId),
      ),
    });
  } catch (error) {
    logger.error(`<getQBPaymentByQBIdAndInternalBillId> - error`, { error: JSON.stringify(error) });
  }
};
