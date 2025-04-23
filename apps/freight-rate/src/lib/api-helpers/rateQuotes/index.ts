import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { rateQuotes, RateQuotesInsert } from '@/server/db/schema';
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

/**
 * Inserts a new rate quote into the database.
 * @param body The rate quote data to insert.
 * @returns The inserted rate quote.
 */
export const insertRateQuote = async (body: RateQuotesInsert) => {
  try {
    await db.insert(rateQuotes).values(body).execute();
  } catch (error) {
    logger.error(`<insertRateQuote> error - ${JSON.stringify(error)}`, error);
  }
};
