import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { Bill, BillInsert, bills } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Creates a new internal bill in the database.
 * @param bill The bill data to insert.
 * @returns The ID of the newly created bill, or undefined if an error occurred.
 */
export const createInternalBill = async (bill: BillInsert): Promise<number | undefined> => {
  try {
    const { insertId } = await db.insert(bills).values(bill);
    return parseInt(insertId, 10);
  } catch (error) {
    logger.error(`<createInternalBill> - error`, { error });
    return undefined;
  }
};

/**
 * Fetches an internal bill from the database using the QuickBooks bill ID.
 * @param qbBillId The QuickBooks bill ID to search for.
 * @returns The bill object if found, otherwise undefined.
 */
export const getInternalBillByQBBillId = async (qbBillId: string): Promise<Bill | undefined> => {
  try {
    return await db.query.bills.findFirst({
      where: eq(bills.qbBillId, qbBillId),
    });
  } catch (error) {
    logger.error(`<getInternalBillByQBBillId> - error`, { error });
  }
};
