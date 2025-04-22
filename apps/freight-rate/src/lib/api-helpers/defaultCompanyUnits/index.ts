import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { DefaultCompanyUnits, defaultCompanyUnits } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Get default company units by company id
 * @param {string} companyId
 * @returns {Promise<DefaultCompanyUnits | undefined>}
 */
export async function getDefaultCompanyUnitsByCompanyId(
  companyId: string,
): Promise<DefaultCompanyUnits | undefined> {
  try {
    return await db.query.defaultCompanyUnits.findFirst({
      where: eq(defaultCompanyUnits.companyId, companyId),
    });
  } catch (error) {
    logger.error(`<getDefaultCompanyUnitsByCompanyId> company id - ${companyId}; error:`, error);
  }
}
