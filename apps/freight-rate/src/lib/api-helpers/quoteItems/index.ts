import { db } from '@/server/db';
import { QuoteItems, quoteItems } from '@/server/db/schema';
import { logger } from '@sentry/nextjs';
import { eq } from 'drizzle-orm';

/**
 * Fetches a quote item by its ID.
 * @param quoteId The ID of the quote item.
 * @returns The quote item if found, otherwise undefined.
 * @example
 * ```ts
 * const quoteItem = await getQuoteItemByQuoteId(quoteId);
 * ```
 **/
export async function getQuoteItemByQuoteId(quoteId: number): Promise<QuoteItems | undefined> {
  try {
    const response = await db.query.quoteItems.findFirst({
      where: eq(quoteItems.id, quoteId),
    });
    return response;
  } catch (error: any) {
    logger.error(`<getQuoteItemByQuoteId> with quoteId - ${quoteId}`, error);
  }
}
