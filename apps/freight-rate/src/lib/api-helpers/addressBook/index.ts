import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { AddressBook, addressBook, AddressBookInsert } from '@/server/db/schema';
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

/**
 * Inserts a new address book item.
 * @param addressBookItem The address book item to insert.
 * @returns A promise that resolves to the inserted address book item's ID or undefined if an error occurs.
 * @example
 * ```ts
 * const addressBookItemId = await insertAddressBookItem(addressBookItem);
 * ```
 **/
export async function insertAddressBookItem(
  addressBookItem: AddressBookInsert,
): Promise<string | undefined> {
  try {
    const { insertId } = await db.insert(addressBook).values(addressBookItem).execute();
    return insertId;
  } catch (error) {
    logger.error('<insertAddressBookItem>', error);
  }
}

/**
 * Deletes an address book item by ID.
 * @param addressBookId The ID of the address book item to delete.
 * @returns A promise that resolves to void or undefined if an error occurs.
 */
export async function deleteAddressBookById(addressBookId: number): Promise<void> {
  try {
    await db.delete(addressBook).where(eq(addressBook.id, addressBookId)).execute();
  } catch (error) {
    logger.error(`<deleteAddressBookById> id - ${addressBookId}; error`, error);
  }
}

/**
 * Updates an address book item by ID.
 * @param id The ID of the address book item to update.
 * @param body The updated address book item data.
 * @returns A promise that resolves to void or undefined if an error occurs.
 */
export async function updateAddressBookById({
  id,
  body,
}: {
  id: number;
  body: Partial<AddressBook>;
}): Promise<void> {
  try {
    await db.update(addressBook).set(body).where(eq(addressBook.id, id)).execute();
  } catch (error) {
    logger.error(`<updateAddressBookById> with id - ${id}`, error);
  }
}
