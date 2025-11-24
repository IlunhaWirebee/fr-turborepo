import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import {
  ItemCatalog,
  QuoteItems,
  quoteItems,
  QuoteItemsInsert,
  RateQuotes,
} from '@/server/db/schema';
import { and, eq, isNull } from 'drizzle-orm';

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

interface QuoteItemWithItemCatalog extends QuoteItems {
  itemCatalog: ItemCatalog[];
}

/**
 * Fetches a quote item by its ID.
 * @param quoteId The ID of the quote item.
 * @returns The quote item if found, otherwise undefined.
 * @example
 * ```ts
 * const quoteItem = await getQuoteItemByQuoteId(quoteId);
 * ```
 **/
export async function getQuoteItemWithItemCatalogByQuoteId(
  quoteId: number,
): Promise<QuoteItemWithItemCatalog | undefined> {
  try {
    return await db.query.quoteItems.findFirst({
      with: {
        itemCatalog: true,
      },
      where: and(eq(quoteItems.id, quoteId), isNull(quoteItems.shipmentId)),
    });
  } catch (error: any) {
    logger.error(`<getQuoteItemWithItemCatalogByQuoteId> with quoteId - ${quoteId}`, error);
  }
}

interface QuoteItemWithItemCatalogAndRates extends QuoteItems {
  itemCatalog: {
    packaging: ItemCatalog['packaging'];
    quantity: ItemCatalog['quantity'];
    weight: ItemCatalog['weight'];
  }[];
  rateQuotes: {
    carrierName: RateQuotes['carrierName'];
    priceTotal: RateQuotes['priceTotal'];
    carrierSCAC: RateQuotes['carrierSCAC'];
  }[];
}
/**
 * Fetches all quote items for a given company ID.
 * @param companyId The ID of the company.
 * @returns An array of quote items with their item catalog and rates.
 **/

export async function getQuoteItemsWithItemCatalogAndRatesByCompanyId(
  companyId: string,
): Promise<QuoteItemWithItemCatalogAndRates[] | undefined> {
  try {
    return await db.query.quoteItems.findMany({
      with: {
        itemCatalog: {
          columns: {
            packaging: true,
            quantity: true,
            weight: true,
          },
        },
        rateQuotes: {
          columns: {
            carrierName: true,
            priceTotal: true,
            carrierSCAC: true,
          },
        },
      },
      where: and(isNull(quoteItems.shipmentId), eq(quoteItems.companyId, companyId)),
    });
  } catch (error: any) {
    logger.error(
      `<getQuoteItemWithItemCatalogAndRatesByCompanyId> with companyId - ${companyId}`,
      error,
    );
  }
}

/**
 * Fetches all quote items for a given company ID.
 * @param companyId The ID of the company.
 * @returns An array of quote items with their item catalog and rates.
 **/
export async function deleteQuoteById(id: number): Promise<void> {
  try {
    await db.delete(quoteItems).where(eq(quoteItems.id, id)).execute();
  } catch (error: any) {
    logger.error(`<deleteQuoteById> with id - ${id}`, error);
  }
}

/**
 * Updates a quote item by its ID.
 * @param id The ID of the quote item.
 * @param body The updated quote item data.
 * @returns A promise that resolves when the update is complete.
 **/
export async function updateQuoteItemById({
  id,
  body,
}: {
  id: number;
  body: Partial<QuoteItems>;
}): Promise<void> {
  try {
    await db.update(quoteItems).set(body).where(eq(quoteItems.id, id)).execute();
  } catch (error: any) {
    logger.error(`<updateQuoteItemById> with id - ${id}`, error);
  }
}

/**
 * Inserts a new quote item into the database.
 * @param body The quote item data to insert.
 * @returns The ID of the inserted quote item.
 **/
export async function insertQuoteItem(body: QuoteItemsInsert): Promise<string | undefined> {
  try {
    const { insertId } = await db.insert(quoteItems).values(body).execute();
    return insertId;
  } catch (error: any) {
    logger.error(`<insertQuoteItem> with body - ${JSON.stringify(body)}`, error);
  }
}
