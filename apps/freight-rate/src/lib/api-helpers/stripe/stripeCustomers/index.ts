import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { StripeCustomer, stripeCustomers } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Get Stripe customer by company ID
 * @param companyId - The ID of the company
 * @returns {Promise<StripeCustomer | undefined>} - The Stripe customer object or undefined if not found
 */
export const getStripeCustomerByCompanyId = async (
  companyId: string,
): Promise<StripeCustomer | undefined> => {
  try {
    return await db.query.stripeCustomers.findFirst({
      where: eq(stripeCustomers.companyId, companyId),
    });
  } catch (error) {
    logger.error(`<getStripeCustomerByCompanyId> companyId: ${companyId}; error: ${error}`);
  }
};
