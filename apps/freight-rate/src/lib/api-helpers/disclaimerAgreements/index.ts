import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { disclaimerAgreements, DisclaimerAgreement } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

type DisclaimerAgreementRequest = Omit<
  DisclaimerAgreement,
  'id' | 'shipmentId' | 'paymentAttemptId' | 'createdAt' | 'updatedAt'
> & {
  shipmentId?: number;
  paymentAttemptId?: string;
};

/**
 * Save disclaimer agreement to the database
 * @param values - The values to save
 * @returns The id of the saved disclaimer agreement
 */
export const saveDisclaimerAgreement = async (
  values: DisclaimerAgreementRequest,
): Promise<number | undefined> => {
  try {
    const { insertId } = await db.insert(disclaimerAgreements).values(values).execute();
    return parseInt(insertId);
  } catch (error) {
    logger.error(`<saveDisclaimerAgreement> values: ${JSON.stringify(values)} error`, error);
  }
};

/**
 * Update disclaimer agreement by id
 * @param values - The values to update
 * @param disclaimerAgreementId - The disclaimerAgreementId to search for
 * @returns void
 */
export const updateDisclaimerAgreementById = async (
  values: Partial<Omit<DisclaimerAgreement, 'id'>>,
  disclaimerAgreementId: number,
): Promise<void> => {
  try {
    await db
      .update(disclaimerAgreements)
      .set(values)
      .where(eq(disclaimerAgreements.id, disclaimerAgreementId))
      .execute();
  } catch (error) {
    logger.error(
      `<updateDisclaimerAgreementById> values: ${JSON.stringify(
        values,
      )} disclaimerAgreementId: ${disclaimerAgreementId} error`,
      error,
    );
  }
};
