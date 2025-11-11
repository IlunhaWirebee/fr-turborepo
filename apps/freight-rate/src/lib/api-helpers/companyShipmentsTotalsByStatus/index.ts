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

// places to update totals :
// 1. When a new shipment is created from FR side (createShipment function)
// 2. When a shipment status is updated (webhook)
// 3. When a shipment is deleted (deleteShipment function)
// 4. When a shipment is created from TMS side (webhook or sync function)
// hs
// total_shipments_booked - done
// total_shipments_delivered
// total_shipments_canceled
// last_booked_shipment_date

// questions:
// it is important to make historical data for shipment because we don't know what is went there before we started to track it?

export enum ShipmentActionType {
  CREATE = 'create',
  UPDATE = 'update',
}

export const updateCompanyShipmentsTotals = async ({
  taiShipment,
  actionType,
  hubspotCompanyId,
}: {
  taiShipment: TaiShipmentResponse;
  actionType: ShipmentActionType;
  hubspotCompanyId: string;
}): Promise<void> => {
  const bookedShipmentStatuses = [shipmentStatuses.booked, shipmentStatuses.committed];
  const deliveredShipmentStatuses = [shipmentStatuses.delivered, shipmentStatuses.complete];

  const companyId = taiShipment.payerOrganization.organizationId;
  const lastBookedShipmentDate = new Date().toISOString();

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
  if (deliveredShipmentStatuses.includes(taiShipment.status)) {
    await updateCompanyShipmentsTotalsByStatus(companyId, ShipmentTotalStatus.DELIVERED, 1);
  }

  if (taiShipment.status === shipmentStatuses.canceled) {
    await updateCompanyShipmentsTotalsByStatus(companyId, ShipmentTotalStatus.CANCELED, 1);
  }
  await updateShipmentStatusesTotalsInHubspot({
    companyId,
    hubspotCompanyId,
  });
};
