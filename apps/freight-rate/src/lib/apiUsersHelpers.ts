import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { User, user } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
/**
 * Retrieves the first user associated with a given company ID.
 *
 * @param {string} companyId - The ID of the company to search for.
 * @returns {Promise<User | undefined>} A promise that resolves to the first user found, or undefined if no user is found.
 * @throws Will log an error if the database query fails.
 */
export const getFirstUserByCompanyId = async (companyId: string): Promise<User | undefined> => {
  try {
    return await db.query.user.findFirst({
      where: eq(user.customerId, companyId),
    });
  } catch (error) {
    logger.error(`Error getting user by company id: ${companyId}`, error);
    return;
  }
};
