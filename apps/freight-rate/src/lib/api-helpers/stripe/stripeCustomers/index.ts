import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { StripeCustomer, StripeCustomerInsert, stripeCustomers } from '@/server/db/schema';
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

/**
 * Create a Stripe customer
 * @param {StripeCustomer} values - The Stripe customer object
 * @returns {Promise<string | undefined>} - The ID of the created Stripe customer or undefined if an error occurred
 */
export const createFreightRateStripeCustomer = async (
  values: StripeCustomerInsert,
): Promise<string | undefined> => {
  try {
    const { insertId } = await db.insert(stripeCustomers).values(values).execute();
    return insertId;
  } catch (error) {
    logger.error(`<createStripeCustomer> error`, { values, error });
    return;
  }
};
