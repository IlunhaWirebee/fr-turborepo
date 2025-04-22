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
