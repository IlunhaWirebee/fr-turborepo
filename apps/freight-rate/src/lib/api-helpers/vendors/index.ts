import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { Vendor, VendorInsert, vendors } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Fetches a vendor from the database using the TAI vendor ID.
 * @param taiVendorId The TAI vendor ID to search for.
 * @returns The vendor object if found, otherwise undefined.
 */
export const getVendorByTaiVendorId = async (taiVendorId: number): Promise<Vendor | undefined> => {
  try {
    return await db.query.vendors.findFirst({
      where: eq(vendors.taiId, taiVendorId),
    });
  } catch (error) {
    logger.error(`<getVendorByTaiVendorId> - error`, { error });
  }
};
/**
 * Fetches a vendor from the database using the QB vendor ID.
 * @param qbVendorId The QB vendor ID to search for.
 * @returns The vendor object if found, otherwise undefined.
 */
export const getVendorByQBVendorId = async (qbVendorId: string): Promise<Vendor | undefined> => {
  try {
    return await db.query.vendors.findFirst({
      where: eq(vendors.qbId, qbVendorId),
    });
  } catch (error) {
    logger.error(`<getVendorByQBVendorId> - error`, { error });
  }
};
/**
 * Fetches a vendor from the database using the vendor ID.
 * @param vendorId The vendor ID to search for.
 * @returns The vendor object if found, otherwise undefined.
 */
export const getVendorById = async (vendorId: number): Promise<Vendor | undefined> => {
  try {
    return await db.query.vendors.findFirst({
      where: eq(vendors.id, vendorId),
    });
  } catch (error) {
    logger.error(`<getVendorById> - error`, { error });
  }
};

/**
 * Creates a new internal vendor in the database.
 * @param body The vendor data to insert.
 * @returns The ID of the newly created vendor, or undefined if an error occurred.
 */
export const createInternalVendor = async (body: VendorInsert): Promise<number | undefined> => {
  try {
    const { insertId } = await db.insert(vendors).values(body);
    return parseInt(insertId, 10);
  } catch (error) {
    logger.error(`<createInternalVendor> - error`, { error });
    return;
  }
};
