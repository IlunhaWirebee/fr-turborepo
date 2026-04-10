import { TaiShipmentPricingDetails, TaiShipmentPricingDetailsVendor } from '@/@types/Shipments';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { logger } from '@/lib/services/logsApiProvider';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { db } from '@/server/db';
import {
  shipmentsPriceLineItems,
  shipmentsPriceLineItemsChangesLog,
  ShipmentsPriceLineItemsInsert,
} from '@/server/db/schema';
import { and, eq, sql } from 'drizzle-orm';

/**
 * @description This function is used to sync the shipment payment line items.
 * @param shipmentId number
 * @param companyId number
 * @returns Promise<void>
 */
export const syncShipmentPaymentLineItems = async ({
  shipmentId,
  companyId,
}: {
  shipmentId: number;
  companyId: number;
}) => {
  try {
    const { getTaiShipmentPricingDetails } = taiApiHelpers();

    const pricingDetails = await getTaiShipmentPricingDetails(shipmentId);

    if (!pricingDetails) {
      logger.error(
        `<syncShipmentPaymentLineItems> no pricing details found for shipment ID ${shipmentId}`,
      );
      return;
    }

    const lineItems = convertTaiPricingDetailsToFRLineItems(pricingDetails, shipmentId, companyId);

    await updateShipmentPriceLineItems({ companyId, shipmentId, newItems: lineItems });
  } catch (error) {
    logger.error(`<syncShipmentPaymentLineItems> error`, error);
  }
};

/**
 * @description This function used to create shipment payment line items.
 * @param shipmentId number
 * @param companyId number
 * @returns Promise<void>
 */
export const createShipmentPaymentLineItems = async ({
  shipmentId,
  companyId,
}: {
  shipmentId: number;
  companyId: number;
}) => {
  try {
    const { getTaiShipmentPricingDetails } = taiApiHelpers();
    const pricingDetails = await getTaiShipmentPricingDetails(shipmentId);

    if (!pricingDetails) {
      logger.error(
        `<createShipmentPaymentLineItems> no pricing details found for shipment ID ${shipmentId}`,
      );
      return;
    }

    const lineItems = convertTaiPricingDetailsToFRLineItems(pricingDetails, shipmentId, companyId);

    await Promise.all([
      db.insert(shipmentsPriceLineItems).values(lineItems),
      db.insert(shipmentsPriceLineItemsChangesLog).values(
        lineItems.map((lineItem) => ({
          versionId: 1,
          ...lineItem,
        })),
      ),
    ]);
  } catch (error) {
    logger.error(`<createShipmentPaymentLineItems> error`, error);
  }
};

/**
 * Convert TAI pricing details to Freight Rate line items.
 * @param {TaiShipmentPricingDetails} pricingDetails - The TAI shipment pricing details.
 * @param {number} shipmentId - The ID of the shipment.
 * @param {number} companyId - The ID of the company.
 * @returns {ShipmentPriceLineItem[]} - The converted shipment price line items.
 */
export const convertTaiPricingDetailsToFRLineItems = (
  pricingDetails: TaiShipmentPricingDetails,
  shipmentId: number,
  companyId: number,
): ShipmentsPriceLineItemsInsert[] => {
  const lineItems = pricingDetails.vendors.reduce(
    (acc: ShipmentsPriceLineItemsInsert[], item: TaiShipmentPricingDetailsVendor) => {
      const vendorLineItems = item.charges.map((lineItem) => ({
        description: lineItem?.accessorialName ?? lineItem?.chargeType,
        amount: lineItem.sell,
        shipmentId,
        companyId,
        chargeType: lineItem?.chargeType ?? null,
        accessorialName: lineItem?.accessorialName ?? null,
        accessorialType: lineItem?.accessorialType ?? null,
        accessorialId: lineItem?.accessorialId ?? null,
      }));

      acc.push(...vendorLineItems);
      return acc;
    },
    [],
  );

  return lineItems;
};

/**
 * Update shipment price line items in the database.
 * @param {number} companyId - The ID of the company.
 * @param {number} shipmentId - The ID of the shipment.
 * @param {ShipmentsPriceLineItemsInsert[]} newItems - The new shipment price line items to insert.
 * @returns {Promise<void>}
 */
export async function updateShipmentPriceLineItems({
  companyId,
  shipmentId,
  newItems,
}: {
  companyId: number;
  shipmentId: number;
  newItems: ShipmentsPriceLineItemsInsert[];
}) {
  try {
    await db.transaction(async (tx) => {
      const [{ maxVersion }] = await tx
        .select({ maxVersion: sql`COALESCE(MAX(versionId), 0)` })
        .from(shipmentsPriceLineItemsChangesLog)
        .where(eq(shipmentsPriceLineItemsChangesLog.shipmentId, shipmentId));

      const lastVersion = parseInt(maxVersion as string);

      const lastVersionItems =
        lastVersion > 0
          ? await tx
              .select({
                invoiceLineItemId: shipmentsPriceLineItemsChangesLog.invoiceLineItemId,
                description: shipmentsPriceLineItemsChangesLog.description,
                amount: shipmentsPriceLineItemsChangesLog.amount,
                chargeType: shipmentsPriceLineItemsChangesLog.chargeType,
                accessorialName: shipmentsPriceLineItemsChangesLog.accessorialName,
                accessorialType: shipmentsPriceLineItemsChangesLog.accessorialType,
                accessorialId: shipmentsPriceLineItemsChangesLog.accessorialId,
              })
              .from(shipmentsPriceLineItemsChangesLog)
              .where(
                and(
                  eq(shipmentsPriceLineItemsChangesLog.shipmentId, shipmentId),
                  eq(shipmentsPriceLineItemsChangesLog.versionId, lastVersion),
                ),
              )
          : [];

      if (normalize(lastVersionItems) === normalize(newItems)) {
        logger.info(
          `<updateShipmentPriceLineItems> ${shipmentId} - no changes in line items`,
          JSON.stringify({
            lastVersionItems,
            newItems,
          }),
        );
        return;
      }

      const nextVersion = lastVersion + 1;
      logger.info(
        `<updateShipmentPriceLineItems> ${shipmentId} - updating line items, version: ${nextVersion}`,
        JSON.stringify({
          lastVersionItems,
          newItems,
        }),
      );

      await tx
        .insert(shipmentsPriceLineItemsChangesLog)
        .values(
          newItems.map((o) => ({
            versionId: nextVersion,
            companyId,
            shipmentId,
            invoiceLineItemId: o.invoiceLineItemId,
            description: o.description,
            amount: o.amount,
            chargeType: o?.chargeType,
            accessorialName: o?.accessorialName,
            accessorialType: o?.accessorialType,
            accessorialId: o?.accessorialId,
          })),
        )
        .execute();

      await tx
        .delete(shipmentsPriceLineItems)
        .where(eq(shipmentsPriceLineItems.shipmentId, shipmentId))
        .execute();
      await tx.insert(shipmentsPriceLineItems).values(newItems).execute();
    });
  } catch (error) {
    logger.error(
      `<updateShipmentPriceLineItems> ${shipmentId} - error while updating line items`,
      error,
    );
  }
}
export interface LastShipmentPriceLineItemsHistoryDiff {
  invoiceLineItemId: number;
  description: string;
  amount: number;
  chargeType: string;
  accessorialName: string;
  accessorialType: string;
  accessorialId: number;
  amountDiff: number;
}
/**
 * Get the last shipment price line items history diff.
 * @param {number} shipmentId - The ID of the shipment.
 * @returns {Promise<ShipmentPriceLineItem[]>} - The last shipment price line items history diff.
 */
export const getLastShipmentPriceLineItemsHistoryDiff = async ({
  shipmentId,
}: {
  shipmentId: number;
}): Promise<LastShipmentPriceLineItemsHistoryDiff[]> => {
  try {
    const [{ maxVersion }] = await db
      .select({ maxVersion: sql`COALESCE(MAX(versionId), 0)` })
      .from(shipmentsPriceLineItemsChangesLog)
      .where(eq(shipmentsPriceLineItemsChangesLog.shipmentId, shipmentId));

    const lastVersion = parseInt(maxVersion as string);

    const [lastVersionItems, beforeLastVersionItems] = await Promise.all([
      db
        .select({
          invoiceLineItemId: shipmentsPriceLineItemsChangesLog.invoiceLineItemId,
          description: shipmentsPriceLineItemsChangesLog.description,
          amount: shipmentsPriceLineItemsChangesLog.amount,
          chargeType: shipmentsPriceLineItemsChangesLog.chargeType,
          accessorialName: shipmentsPriceLineItemsChangesLog.accessorialName,
          accessorialType: shipmentsPriceLineItemsChangesLog.accessorialType,
          accessorialId: shipmentsPriceLineItemsChangesLog.accessorialId,
        })
        .from(shipmentsPriceLineItemsChangesLog)
        .where(
          and(
            eq(shipmentsPriceLineItemsChangesLog.shipmentId, shipmentId),
            eq(shipmentsPriceLineItemsChangesLog.versionId, lastVersion),
          ),
        ),
      db
        .select({
          invoiceLineItemId: shipmentsPriceLineItemsChangesLog.invoiceLineItemId,
          description: shipmentsPriceLineItemsChangesLog.description,
          amount: shipmentsPriceLineItemsChangesLog.amount,
          chargeType: shipmentsPriceLineItemsChangesLog.chargeType,
          accessorialName: shipmentsPriceLineItemsChangesLog.accessorialName,
          accessorialType: shipmentsPriceLineItemsChangesLog.accessorialType,
          accessorialId: shipmentsPriceLineItemsChangesLog.accessorialId,
        })
        .from(shipmentsPriceLineItemsChangesLog)
        .where(
          and(
            eq(shipmentsPriceLineItemsChangesLog.shipmentId, shipmentId),
            eq(shipmentsPriceLineItemsChangesLog.versionId, lastVersion - 1),
          ),
        ),
    ]);

    if (normalize(lastVersionItems) === normalize(beforeLastVersionItems)) {
      logger.info(
        `<getLastShipmentPriceLineItemsHistoryDiff> ${shipmentId} - no changes in line items`,
        {
          lastVersionItems,
          beforeLastVersionItems,
        },
      );
      return;
    }
    let lineItemsPriceDiff = [];
    const diff = lastVersionItems.filter((item) => {
      const diffRes = !beforeLastVersionItems.some(
        (beforeItem) =>
          item.description === beforeItem.description &&
          item.amount === beforeItem.amount &&
          item.chargeType === beforeItem.chargeType &&
          item.accessorialName === beforeItem.accessorialName &&
          item.accessorialType === beforeItem.accessorialType &&
          item.accessorialId === beforeItem.accessorialId,
      );
      const itemsExisted = beforeLastVersionItems.some(
        (beforeItem) => item.description === beforeItem.description,
      );

      if (diffRes && itemsExisted) {
        lineItemsPriceDiff = [
          ...lineItemsPriceDiff,
          {
            ...item,
            amountDiff: roundToTwoDigitsAfterComma(
              item.amount -
                beforeLastVersionItems.find(
                  (beforeItem) => item.description === beforeItem.description,
                )?.amount,
            ),
          },
        ];
      }
      if (diffRes && !itemsExisted) {
        lineItemsPriceDiff = [
          ...lineItemsPriceDiff,
          {
            ...item,
            amountDiff: item.amount,
          },
        ];
      }
      return diffRes;
    });
    logger.info(
      `<getLastShipmentPriceLineItemsHistoryDiff> ${shipmentId} - line items diff`,
      JSON.stringify({
        lastVersionItems,
        beforeLastVersionItems,
        diff,
      }),
    );
    return lineItemsPriceDiff;
  } catch (error) {
    logger.error(
      `<getLastShipmentPriceLineItemsHistoryDiff> ${shipmentId} - error while getting line items`,
      error,
    );
  }
};

/**
 * Normalize and stringify an array of shipment price line items.
 * @param {ShipmentsPriceLineItemsInsert[]} arr - The array of shipment price line items.
 * @returns {string} - The normalized and stringified array.
 */
const normalize = (arr: ShipmentsPriceLineItemsInsert[]) =>
  JSON.stringify(
    arr
      .map((i) => ({
        description: i.description,
        amount: i.amount,
        chargeType: i?.chargeType,
        accessorialName: i?.accessorialName,
        accessorialId: i?.accessorialId,
        accessorialType: i?.accessorialType,
      }))
      .sort(
        (a, b) =>
          a.description.localeCompare(b.description) ||
          a.amount - b.amount ||
          a.chargeType.localeCompare(b.chargeType) ||
          a.accessorialName.localeCompare(b.accessorialName) ||
          a.accessorialType.localeCompare(b.accessorialType) ||
          a.accessorialId - b.accessorialId,
      ),
  );
