import { TaiShipmentResponse } from '@/@types/TAI';
import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { updateShipmentStatusesTotalsInHubspot } from '@/lib/hubspotApiHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { companyShipmentsTotalsByStatus, CustomerShipmentsTotals } from '@/server/db/schema';
import { AnyColumn, eq, sql } from 'drizzle-orm';

export enum ShipmentTotalStatus {
  BOOKED = 'totalBooked',
  DELIVERED = 'totalDelivered',
  CANCELED = 'totalCanceled',
}

/**
 * Update shipment totals for a company by its ID and status
 * @param companyId - The ID of the company
 * @param statusName - The status name to update
 * @param incrementValue - The value to increment (can be negative to decrement)
 * @param dateOfLastBookedShipment - Optional date of the last booked shipment
 * @returns void
 */
export const updateCompanyShipmentsTotalsByStatus = async (
  companyId: number,
  statusName: ShipmentTotalStatus,
  incrementValue: number,
  dateOfLastBookedShipment?: string,
): Promise<void> => {
  logger.info(
    `<updateCompanyShipmentsTotalsByStatus>: Updating shipment totals for company ${companyId} with status ${statusName} by ${incrementValue}`,
  );
  try {
    const increment = (column: AnyColumn, value = 1) => {
      return sql`${column} + ${value}`;
    };

    let body: Record<string, any> = {
      [statusName]: increment(companyShipmentsTotalsByStatus[statusName], incrementValue),
    };

    if (dateOfLastBookedShipment) {
      body.dateOfLastBookedShipment = dateOfLastBookedShipment;
    }

    await db
      .update(companyShipmentsTotalsByStatus)
      .set(body)
      .where(eq(companyShipmentsTotalsByStatus.companyId, companyId));
  } catch (error) {
    logger.error(
      `<updateCompanyShipmentsTotalsByStatus>: Error updating shipment totals for company ${companyId} with status ${statusName}: ${error}`,
    );
  }
};

/**
 * Get shipment totals for a company by its ID
 * @param companyId - The ID of the company
 * @returns CustomerShipmentsTotals | null
 */
export const getCompanyShipmentTotalsByCompanyId = async (
  companyId: number,
): Promise<CustomerShipmentsTotals | null> => {
  try {
    return await db.query.companyShipmentsTotalsByStatus.findFirst({
      where: eq(companyShipmentsTotalsByStatus.companyId, companyId),
    });
  } catch (error) {
    logger.error(
      `<getCompanyShipmentTotalsByCompanyId>: Error fetching shipment totals for company ${companyId}: ${error}`,
    );
    return null;
  }
};

/**
 * Create a new shipment totals record for a company
 * @param companyId - The ID of the company
 * @returns void
 */
export const createCompanyShipmentTotalsRecord = async (companyId: number): Promise<void> => {
  try {
    await db.insert(companyShipmentsTotalsByStatus).values({
      companyId,
      totalBooked: 0,
      totalDelivered: 0,
      totalCanceled: 0,
      dateOfLastBookedShipment: null,
    });
  } catch (error) {
    logger.error(
      `<createCompanyShipmentTotalsRecord>: Error creating shipment totals record for company ${companyId}: ${error}`,
    );
  }
};

export enum ShipmentActionType {
  CREATE = 'create',
  UPDATE = 'update',
}
/**
 * Update company shipment totals based on shipment action and status
 * @param taiShipment - The TAI shipment object
 * @param actionType - The action type (create or update)
 * @param hubspotCompanyId - The HubSpot company ID
 * @param taiShipmentStatusBeforeUpdate - Optional previous status of the shipment before update
 * @returns void
 */
export const updateCompanyShipmentsTotals = async ({
  taiShipment,
  actionType,
  hubspotCompanyId,
  taiShipmentStatusBeforeUpdate,
}: {
  taiShipment: TaiShipmentResponse;
  actionType: ShipmentActionType;
  hubspotCompanyId: string;
  taiShipmentStatusBeforeUpdate?: string;
}): Promise<void> => {
  logger.info(
    `<updateCompanyShipmentsTotals>: Updating shipment totals for company ${taiShipment.payerOrganization.organizationId} due to ${actionType} action on shipment ${taiShipment.shipmentId}. Old status: ${taiShipmentStatusBeforeUpdate}, New status: ${taiShipment.status}`,
  );
  const bookedShipmentStatuses = [
    shipmentStatuses.booked,
    shipmentStatuses.committed,
    shipmentStatuses.inTransit,
    shipmentStatuses.ready,
    shipmentStatuses.sent,
    shipmentStatuses.outForDelivery,
    shipmentStatuses.dispatched,
  ];
  const deliveredShipmentStatuses = [shipmentStatuses.delivered, shipmentStatuses.complete];

  const companyId = taiShipment.payerOrganization.organizationId;
  const lastBookedShipmentDate = new Date().toISOString();

  const companyShipmentsTotalsExisting = await getCompanyShipmentTotalsByCompanyId(companyId);

  if (!companyShipmentsTotalsExisting) {
    logger.info(
      `<updateCompanyShipmentsTotals>: No existing totals for company ${companyId}, creating new record`,
    );
    await createCompanyShipmentTotalsRecord(companyId);
  }
  // handle create tai shipment webhook
  if (
    actionType === ShipmentActionType.CREATE &&
    bookedShipmentStatuses.includes(taiShipment.status)
  ) {
    await updateCompanyShipmentsTotalsByStatus(
      companyId,
      ShipmentTotalStatus.BOOKED,
      1,
      lastBookedShipmentDate,
    );
  }

  // handle shipment update webhook without status change
  if (taiShipmentStatusBeforeUpdate && taiShipmentStatusBeforeUpdate === taiShipment.status) {
    logger.warn(
      `<updateCompanyShipmentsTotals>: No status change for shipment ${taiShipment.shipmentId}, skipping totals update`,
    );
    return;
  }

  if (
    bookedShipmentStatuses.includes(taiShipment.status) &&
    actionType === ShipmentActionType.UPDATE
  ) {
    if (
      taiShipmentStatusBeforeUpdate &&
      bookedShipmentStatuses.includes(taiShipmentStatusBeforeUpdate)
    ) {
      logger.warn(
        `<updateCompanyShipmentsTotals>: Shipment ${taiShipment.shipmentId} moved between booked statuses from ${taiShipmentStatusBeforeUpdate} to ${taiShipment.status}, skipping totals update`,
      );
      return;
    }
    await updateCompanyShipmentsTotalsByStatus(
      companyId,
      ShipmentTotalStatus.BOOKED,
      1,
      lastBookedShipmentDate,
    );
  }

  if (
    deliveredShipmentStatuses.includes(taiShipment.status) &&
    actionType === ShipmentActionType.UPDATE
  ) {
    if (
      (taiShipmentStatusBeforeUpdate === shipmentStatuses.complete &&
        taiShipment.status === shipmentStatuses.delivered) ||
      (taiShipmentStatusBeforeUpdate === shipmentStatuses.delivered &&
        taiShipment.status === shipmentStatuses.complete)
    ) {
      logger.warn(
        `<updateCompanyShipmentsTotals>: Shipment ${taiShipment.shipmentId} moved between delivered statuses, skipping totals update`,
      );
      return;
    }
    await updateCompanyShipmentsTotalsByStatus(companyId, ShipmentTotalStatus.DELIVERED, 1);
  }

  if (
    taiShipment.status === shipmentStatuses.canceled &&
    actionType === ShipmentActionType.UPDATE
  ) {
    await updateCompanyShipmentsTotalsByStatus(companyId, ShipmentTotalStatus.CANCELED, 1);
  }

  if (!hubspotCompanyId) {
    logger.error(
      `<updateCompanyShipmentsTotals>: Missing hubspotCompanyId for company ${companyId}`,
    );
    return;
  }
  await updateShipmentStatusesTotalsInHubspot({
    companyId,
    hubspotCompanyId,
  });
};
