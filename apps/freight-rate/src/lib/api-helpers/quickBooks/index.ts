import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { logger } from '@/lib/services/logsApiProvider';
import { QuickBooksRefreshToken, quickBooksRefreshTokens } from '@/server/db/schema';

/**
 * Fetches the QuickBooks refresh token from the database.
 * @returns {Promise<QuickBooksRefreshToken | undefined>} The QuickBooks refresh token object or null if not found.
 */
export async function getQuickBooksRefreshToken(): Promise<QuickBooksRefreshToken | undefined> {
  try {
    return (await db.query.quickBooksRefreshTokens.findFirst()) as
      | QuickBooksRefreshToken
      | undefined;
  } catch (error) {
    logger.error(`<getQuickBooksRefreshToken> Error: ${error}`);
    return;
  }
}

/**
 * Updates the QuickBooks refresh token in the database.
 * @param {number} id - The ID of the refresh token record to update.
 * @param {string} refreshToken - The new refresh token value.
 * @returns {Promise<string | null>} The updated refresh token or null if not found.
 */
export async function updateQuickBooksRefreshToken({
  id,
  refreshToken,
}: {
  id: number;
  refreshToken: string;
}): Promise<void> {
  try {
    await db
      .update(quickBooksRefreshTokens)
      .set({
        refreshToken,
      })
      .where(eq(quickBooksRefreshTokens.id, id));
  } catch (error) {
    logger.error(`<updateQuickBooksRefreshToken> Error: ${error}`);
  }
}
