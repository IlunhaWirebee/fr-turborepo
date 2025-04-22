import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { ResetUserPassword, resetUserPassword } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Get reset password row by token
 * @param token - The token to search for
 * @returns
 */
export const getResetPasswordRowByToken = async (
  token: string,
): Promise<ResetUserPassword | undefined> => {
  try {
    return await db.query.resetUserPassword.findFirst({
      where: eq(resetUserPassword.token, token),
    });
  } catch (error) {
    logger.error(`<getResetPasswordRowByToken> Error: ${error}`);
  }
};

/**
 * Create reset password row
 * @param auth0UserId - The Auth0 user ID
 * @param token - The token to be stored
 * @returns Promise<void>
 **/
export const removeTokenFromResetPasswordById = async (id: number) => {
  try {
    await db.update(resetUserPassword).set({ token: null }).where(eq(resetUserPassword.id, id));
  } catch (error) {
    logger.error(`<removeTokenFromResetPasswordById> Error: ${error}`);
  }
};
