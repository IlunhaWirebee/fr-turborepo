import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import {
  DefaultCompanyUnits,
  defaultCompanyUnits,
  DefaultCompanyUnitsInsert,
} from '@/server/db/schema';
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

/**
 * Delete default company units by company id
 * @param {string} companyId
 * @returns {Promise<void>}
 */
export async function insertDefaultCompanyUnits(body: DefaultCompanyUnitsInsert) {
  try {
    await db.insert(defaultCompanyUnits).values(body).execute();
  } catch (error) {
    logger.error(`<insertDefaultCompanyUnits> error - ${JSON.stringify(error)}`, error);
  }
}
/**
 * Update default company units
 * @param {DefaultCompanyUnitsInsert} body
 * @param {number} id
 * @returns {Promise<void>}
 */
export async function updateDefaultCompanyUnits({
  body,
  id,
}: {
  body: DefaultCompanyUnitsInsert;
  id: number;
}) {
  try {
    await db.update(defaultCompanyUnits).set(body).where(eq(defaultCompanyUnits.id, id)).execute();
  } catch (error) {
    logger.error(`<updateDefaultCompanyUnits> error - ${JSON.stringify(error)}`, error);
  }
}
