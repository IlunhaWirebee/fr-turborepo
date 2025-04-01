import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { ExtraCharge, extraCharges } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';

interface CreateExtraCharge {
  shipmentId: number;
  companyId: string;
  additionalCharge: number;
  type: string;
}

enum ExtraChargeStatus {
  Pending = 'Pending',
  Paid = 'Paid',
}

/**
 * Get extra charges by shipment id
 * @param shipmentId number
 * @returns ExtraCharge[]
 */
export const getExtraChargesByShipmentId = async (shipmentId: number) => {
  try {
    return db.query.extraCharges.findMany({
      where: eq(extraCharges.shipmentId, shipmentId),
    });
  } catch (error) {
    logger.error(`<getExtraChargesByShipmentId> shipment id - ${shipmentId} error`, error);
    return;
  }
};

/**
 * Get active (pending) extra charges by shipment id
 * @param shipmentId number
 * @returns ExtraCharge[] | undefined
 */
export const getActiveExtraChargesByShipmentId = async (
  shipmentId: number,
): Promise<ExtraCharge[] | undefined> => {
  try {
    return db.query.extraCharges.findMany({
      where: and(
        eq(extraCharges.shipmentId, shipmentId),
        eq(extraCharges.status, ExtraChargeStatus.Pending),
      ),
    });
  } catch (error) {
    logger.error(`<getExtraChargesByShipmentId> shipment id - ${shipmentId} error`, error);
    return;
  }
};

/**
 * Create extra charge for failed transaction
 * @param {CreateExtraCharge} values
 * @returns Promise<any>
 */
export const createExtraChargeForFailedTransaction = async (
  values: CreateExtraCharge,
): Promise<void> => {
  try {
    logger.info(`<createExtraChargeForFailedTransaction> values`, values);
    await db
      .insert(extraCharges)
      .values({
        ...values,
        status: ExtraChargeStatus.Pending,
        createdBasedOnFailedPayment: true,
      })
      .execute();
  } catch (error) {
    logger.error(`<createExtraChargeForFailedTransaction> error`, error);
    return;
  }
};

/**
 * Update extra charge status
 * @param extraChargeId number
 * @param status string
 * @returns Promise<void>
 **/
export const updateExtraChargeStatus = async (
  extraChargeId: number,
  status: string,
): Promise<void> => {
  try {
    await db
      .update(extraCharges)
      .set({ status })
      .where(eq(extraCharges.id, extraChargeId))
      .execute();
  } catch (error) {
    logger.error(`<updateExtraChargeStatus> extra charge id - ${extraChargeId} error`, error);
    return;
  }
};

/**
 * Set invoice id to active extra charges by shipment id
 * @param shipmentId number
 * @param status string
 * @returns Promise<void>
 **/
export const setInvoiceIdToActiveExtraCharges = async (shipmentId: number, invoiceId: number) => {
  try {
    await db
      .update(extraCharges)
      .set({ invoiceId: invoiceId })
      .where(
        and(
          eq(extraCharges.shipmentId, shipmentId),
          eq(extraCharges.status, ExtraChargeStatus.Pending),
        ),
      );
  } catch (error: any) {
    logger.error('Update active additional charges', error);
  }
};
