import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { AddressBook, addressBook } from '@/server/db/schema';
import { and, eq, like } from 'drizzle-orm';

/**
 * Fetches address book items by company ID.
 * @param companyId The company ID.
 * @returns A promise that resolves to an array of address book items or undefined if an error occurs.
 * @example
 * ```ts
 * const addressBookItems = await getAddressBookItemsByCompanyId(companyId);
 * ```
 **/
export async function getAddressBookItemsByCompanyId(
  companyId: string,
): Promise<AddressBook[] | undefined> {
  try {
    const response = await db.query.addressBook.findMany({
      where: eq(addressBook.companyId, companyId),
    });
    return response;
  } catch (error) {
    logger.error(`<getAddressBookItemsByCompanyId> with companyId - ${companyId}`, error);
  }
}
/**
 * Fetches address book items by company ID and company name.
 * @param companyId The company ID.
 * @param companyName The company name.
 * @returns A promise that resolves to an array of address book items or undefined if an error occurs.
 * @example
 * ```ts
 * const addressBookItems = await getAddressBookItemsByCompanyId(companyId);
 * ```
 **/
export async function getAddressBookItemsByCompanyIdAndCompanyName(
  companyId: string,
  companyName: string,
): Promise<AddressBook[] | undefined> {
  try {
    const response = await db.query.addressBook.findMany({
      where: and(
        eq(addressBook.companyId, companyId),
        like(addressBook.companyName, `%${companyName}%`),
      ),
    });
    return response;
  } catch (error) {
    logger.error(
      `<getAddressBookItemsByCompanyIdAndCompanyName> with companyId - ${companyId}, companyName - ${companyName}`,
      error,
    );
  }
}
