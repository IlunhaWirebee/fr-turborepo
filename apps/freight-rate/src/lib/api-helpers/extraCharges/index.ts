import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { ExtraCharge, extraCharges } from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';

interface CreateExtraCharge {
  shipmentId: number;
  companyId: string;
  additionalCharge: number;
  type: string;
  staffId?: string;
  auth0UserId?: string;
  status?: string;
  createdFromBackOfficeShipmentCreation?: boolean;
  invoiceId?: number;
  createdBeforeMainPayment?: boolean;
}

export enum ExtraChargeStatus {
  Pending = 'Pending',
  Paid = 'Paid',
}

/**
 * Create extra charge
 * @param {CreateExtraCharge} values
 * @returns Promise<string> - insertId
 */
export const createExtraCharge = async (values: CreateExtraCharge): Promise<string | undefined> => {
  try {
    const { insertId } = await db.insert(extraCharges).values(values).execute();
    return insertId;
  } catch (error) {
    logger.error(`<createExtraCharge> error`, { values, error });
    return;
  }
};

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

/**
 * Enable extra charge by id (set status to pending)
 * @param extraChargeId number
 * @returns Promise<void>
 **/
export const enableExtraChargeById = async (extraChargeId: number) => {
  try {
    return await db
      .update(extraCharges)
      .set({ status: ExtraChargeStatus.Pending })
      .where(eq(extraCharges.id, extraChargeId));
  } catch (error) {
    logger.error(`<enableExtraChargeById> ${extraChargeId} error`, { error });
  }
};

/**
 * Mark extra charges as paid for a given invoice ID.
 * @param {number} invoiceId - The invoice ID.
 * @returns {Promise<void>}
 */
export const makeExtraChargesPaidByInvoiceId = async (invoiceId: number) => {
  try {
    await db
      .update(extraCharges)
      .set({ status: ExtraChargeStatus.Paid })
      .where(eq(extraCharges.invoiceId, invoiceId));
  } catch (error) {
    logger.error(`<makeExtraChargePaidByInvoiceId> invoice id - ${invoiceId} error`, error);
  }
};
/**
 * Mark extra charges as paid for a given shipment ID.
 * @param {number} shipmentId - The shipment ID.
 * @returns {Promise<void>}
 */
export const makeExtraChargesPaidByShipmentId = async (shipmentId: number) => {
  try {
    await db
      .update(extraCharges)
      .set({ status: ExtraChargeStatus.Paid })
      .where(eq(extraCharges.shipmentId, shipmentId));
  } catch (error) {
    logger.error(`<makeExtraChargePaidByShipmentId> shipment id - ${shipmentId} error`, error);
  }
};

/**
 * Update extra charges status to paid
 * @param extraChargeId number
 * @param isFirstShipmentPayment boolean
 * @param activeExtraCharges any[]
 * @returns Promise<void>
 **/
export const updateExtraChargesStatus = async (
  extraChargeId: number,
  isFirstShipmentPayment: boolean,
  activeExtraCharges: any[],
) => {
  try {
    if (!isFirstShipmentPayment) {
      await db
        .update(extraCharges)
        .set({ status: shipmentPaymentStatuses.paid })
        .where(eq(extraCharges.id, extraChargeId));
      return;
    }
    activeExtraCharges.reduce(
      async (accPromise, extraCharge) =>
        accPromise.then(async () => {
          await db
            .update(extraCharges)
            .set({ status: shipmentPaymentStatuses.paid })
            .where(eq(extraCharges.id, extraCharge.id));
        }),
      Promise.resolve(),
    );
  } catch (error) {
    logger.error(`<updateExtraChargesStatus> extra charge id - ${extraChargeId} error`, { error });
  }
};
