import { db } from '@/server/db';
import { and, eq, isNull } from 'drizzle-orm';
import { TaiShipmentResponse } from '@/@types/TAI';
import { ItemCatalog, itemCatalog, ItemCatalogInsert } from '@/server/db/schema';
import { allPackageTypes } from '@/components/LineItems/Constants';
import { logger } from '@/lib/services/logsApiProvider';
import { PALLET_TYPE_NAME, PALLET_TYPE_VALUE } from '@/lib/api-helpers/shipments/createShipment';

/**
 * Insert item catalog data
 * @description This function inserts item catalog data into the database.
 * @param shipmentBody - The shipment data to be inserted.
 * @param insertId - The ID of the shipment or quote.
 * @param isShipmentItem - A boolean indicating if the item is part of a shipment.
 * @returns {Promise<void>} - A promise that resolves when the operation is complete.
 */
export const insertItemCatalogFromShipmentBody = async ({
  shipmentBody,
  insertId,
  companyId,
  staffId,
  isShipmentItem = true,
  auth0UserId,
}: {
  shipmentBody: TaiShipmentResponse;
  insertId: number;
  companyId: string;
  staffId: string;
  isShipmentItem?: boolean;
  auth0UserId?: string;
}): Promise<void> => {
  try {
    const itemsCatalogValues = shipmentBody.commodities.map((commodity) => {
      const weight = !!commodity.handlingQuantity
        ? commodity.weightTotal / commodity.handlingQuantity
        : commodity.weightTotal;
      return {
        companyId,
        staffId,
        auth0UserId,
        itemDescription: commodity.description,
        nmfc: commodity.nmfc,
        weight: weight,
        quantity: commodity.handlingQuantity,
        packaging:
          commodity.packagingType.toString() === PALLET_TYPE_NAME
            ? PALLET_TYPE_VALUE
            : allPackageTypes.find((item) => item.label === commodity.packagingType)?.value,
        length: commodity.length,
        width: commodity.width,
        height: commodity.height,
        freightClass: commodity.freightClass,
        hazardousMaterials: commodity.hazardousMaterial,
        UNNumber: commodity.unNumber,
        packingGroup: commodity.packingGroup,
        shipmentTableId: isShipmentItem ? insertId : null,
        quoteTableId: isShipmentItem ? null : insertId,
        quoteLineItem: isShipmentItem ? false : true,
      };
    });

    await db.insert(itemCatalog).values(itemsCatalogValues);
  } catch (error) {
    logger.error(
      `<insertItemCatalogFromShipmentBody> ${insertId}; shipmentBody - ${JSON.stringify(
        shipmentBody,
      )}`,
      error,
    );
  }
};

/**
 * Insert item catalog data
 * @description This function inserts item catalog data into the database.
 * @param itemCatalogData - The item catalog data to be inserted.
 * @returns {Promise<string | undefined>} - A promise that resolves to the inserted item's ID or undefined if an error occurs.
 */
export const insertItemCatalog = async (
  itemCatalogData: ItemCatalogInsert,
): Promise<string | undefined> => {
  try {
    const { insertId } = await db.insert(itemCatalog).values(itemCatalogData).execute();
    return insertId;
  } catch (error) {
    logger.error(`<insertItemCatalog> itemCatalogData - ${JSON.stringify(itemCatalogData)}`, error);
  }
};

/**
 * Update item catalog data
 * @description This function updates item catalog data in the database.
 * @param shipmentBody - The shipment data to be updated.
 * @param insertId - The ID of the shipment or quote.
 * @returns {Promise<void>} - A promise that resolves when the operation is complete.
 */
export const updateItemCatalogWithShipmentBody = async (
  shipmentBody: TaiShipmentResponse,
  insertId: number,
): Promise<void> => {
  try {
    const itemsCatalog = shipmentBody.commodities.map((commodity) => {
      return {
        companyId: shipmentBody.customer.billToOrganizationId.toString(),
        staffId: shipmentBody.customer.staffID.toString(),
        itemDescription: commodity.description,
        nmfc: commodity.nmfc,
        weight: commodity.weightTotal / commodity.handlingQuantity,
        quantity: commodity.handlingQuantity,
        shipmentTableId: insertId,
        packaging:
          commodity.packagingType.toString() === 'Pallet'
            ? '120'
            : allPackageTypes.find((item) => item.label === commodity.packagingType)?.value,
        length: commodity.length,
        width: commodity.width,
        height: commodity.height,
        freightClass: commodity.freightClass,
        hazardousMaterials: commodity.hazardousMaterial,
        UNNumber: commodity.unNumber,
        packingGroup: commodity.packingGroup,
      };
    });
    await db.delete(itemCatalog).where(eq(itemCatalog.shipmentTableId, insertId));
    await db.insert(itemCatalog).values(itemsCatalog);
  } catch (error) {
    logger.error(
      `<updateItemCatalogWithShipmentBody> ${insertId}; shipmentBody - ${JSON.stringify(
        shipmentBody,
      )}`,
      error,
    );
  }
};

/**
 * Update item catalog data by ID.
 * @description This function updates item catalog data in the database based on the ID.
 * @param {number} id - The ID of the item catalog data to be updated.
 * @param {Partial<ItemCatalog>} body - The updated item catalog data.
 * @returns {Promise<void>} - A promise that resolves when the operation is complete.
 */
export const updateItemCatalogById = async ({
  id,
  body,
}: {
  id: number;
  body: Partial<ItemCatalog>;
}) => {
  try {
    await db.update(itemCatalog).set(body).where(eq(itemCatalog.id, id));
  } catch (error) {
    logger.error(`<updateItemCatalogById> id - ${id}; error - ${JSON.stringify(error)}`, error);
  }
};

/**
 * Get item catalog data by company ID.
 * @description This function retrieves item catalog data from the database based on the company ID.
 * @param {string} companyId - The ID of the company.
 * @returns {Promise<ItemCatalog[]>} - A promise that resolves to an array of item catalog data.
 */
export const getActiveItemCatalogDataByCompanyId = async (
  companyId: string,
): Promise<ItemCatalog[]> => {
  try {
    return await db
      .select()
      .from(itemCatalog)
      .where(
        and(
          eq(itemCatalog.companyId, companyId),
          isNull(itemCatalog.quoteLineItem),
          isNull(itemCatalog.shipmentTableId),
        ),
      );
  } catch (error) {
    logger.error(
      `<getActiveItemCatalogDataByCompanyId> ${companyId}; error - ${JSON.stringify(error)}`,
      error,
    );
  }
};

/**
 * Delete item catalog data by ID.
 * @description This function deletes item catalog data from the database based on the ID.
 * @param {number} id - The ID of the item catalog data to be deleted.
 * @returns {Promise<void>} - A promise that resolves when the operation is complete.
 **/
export const deleteItemCatalogById = async (id: number): Promise<void> => {
  try {
    await db.delete(itemCatalog).where(eq(itemCatalog.id, id));
  } catch (error) {
    logger.error(`<deleteItemCatalogById> id - ${id}; error - ${JSON.stringify(error)}`, error);
  }
};
/**
 * Delete item catalog data by quoteTableId.
 * @description This function deletes item catalog data from the database based on the ID.
 * @param {number} quoteTableId - The ID of the quote item.
 * @returns {Promise<void>} - A promise that resolves when the operation is complete.
 **/
export const deleteItemCatalogByQuoteTableId = async (quoteTableId: number): Promise<void> => {
  try {
    await db.delete(itemCatalog).where(eq(itemCatalog.quoteTableId, quoteTableId));
  } catch (error) {
    logger.error(
      `<deleteItemCatalogByQuoteTableId> quoteTableId - ${quoteTableId}; error - ${JSON.stringify(
        error,
      )}`,
      error,
    );
  }
};
