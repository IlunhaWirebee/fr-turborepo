import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { rateQuotes } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Fetches rate quotes by quote table ID.
 * @param quoteTableId The ID of the quote table.
 * @returns The rate quotes if found, otherwise undefined.
 */
export const deleteRateQuoteByQuoteTableId = async (quoteTableId: number) => {
  try {
    await db.delete(rateQuotes).where(eq(rateQuotes.quoteTableId, quoteTableId)).execute();
  } catch (error) {
    logger.error(
      `<deleteRateQuoteByQuoteTableId> quoteTableId - ${quoteTableId}; error - ${JSON.stringify(
        error,
      )}`,
      error,
    );
  }
};
