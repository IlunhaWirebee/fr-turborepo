import { TaiShipmentResponse } from '@/@types/TAI';
import {
  shipmentPaymentStatuses,
  shipmentStatuses,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import {
  createShipmentThroughWebhook,
  getDetailedShipmentForInvoiceSync,
  runInvoicesSync,
  shipmentStatusesToChange,
  updateShipmentPaymentStatusByShipmentId,
} from '@/lib/api-helpers/shipments';
import { db } from '@/server/db';
import { ExtraCharge, extraCharges, shipments, ShipmentTransaction } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/services/logsApiProvider';
import { DWOLLA_PENDING_STATUS } from '@/constants/dwolla';
import { getFirstUserByCompanyId } from '@/lib/apiUsersHelpers';
import {
  CUSTOMER_PO_NUMBER,
  FIRST_PICKUP,
  LAST_DROP,
  POD_SIGNED_BY_REFERENCE_TYPE,
  SHIPPER_REFERENCE_NUMBER,
} from '@/constants/dashboard';
import { getActiveExtraChargesByShipmentId } from '@/lib/api-helpers/extraCharges';

/**
 * If shipment amount is decreased, and there are any active extra charges - decrease them
 * @param activeExtraCharges ExtraCharge array
 * @param totalSell number
 * @param paidAmountWithActiveExtraCharges number
 * @returns Promise<void>
 */
export const decreaseExtraCharges = async (
  activeExtraCharges: ExtraCharge[],
  totalSell: number,
  paidAmountWithActiveExtraCharges: number,
): Promise<void> => {
  const difference = roundToTwoDigitsAfterComma(paidAmountWithActiveExtraCharges - totalSell);
  logger.info('<decreaseExtraCharges>', {
    activeExtraCharges,
    totalSell,
    paidAmountWithActiveExtraCharges,
    difference,
  });
  if (difference <= 0 || !activeExtraCharges.length) {
    return;
  }

  const activeExtraChargesSorted = activeExtraCharges.sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  let remainingDifference = difference;
  try {
    for (let i = 0; i < activeExtraChargesSorted.length; i++) {
      const chargeAmount = activeExtraChargesSorted[i].additionalCharge || 0;
      if (chargeAmount <= remainingDifference) {
        await db
          .update(extraCharges)
          .set({ status: 'Paid' })
          .where(eq(extraCharges.id, activeExtraChargesSorted[i].id));

        remainingDifference -= chargeAmount;

        if (remainingDifference <= 0) {
          break;
        }

        continue;
      }

      await db
        .update(extraCharges)
        .set({
          additionalCharge: roundToTwoDigitsAfterComma(chargeAmount - remainingDifference),
        })
        .where(eq(extraCharges.id, activeExtraChargesSorted[i].id));
      break;
    }

    const shipmentId = activeExtraChargesSorted[0].shipmentId;

    const activeExtraCharges = await getActiveExtraChargesByShipmentId(shipmentId);

    if (!activeExtraCharges.length) {
      await updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentPaymentStatuses.paid,
      });
      return;
    }
  } catch (error) {
    logger.error(`<decreaseExtraCharges> - error ${JSON.stringify(error)}`);
  }
};
/**
 * If shipment amount is increased, and there are any active extra charges - increase last extra charge
 * @param activeExtraCharges ExtraCharge array
 * @param totalSell number
 * @param paidAmountWithActiveExtraCharges number
 * @returns Promise<void>
 */
export const increaseExtraCharges = async (
  activeExtraCharges: ExtraCharge[],
  totalSell: number,
  paidAmountWithActiveExtraCharges: number,
): Promise<void> => {
  const difference = roundToTwoDigitsAfterComma(totalSell - paidAmountWithActiveExtraCharges);
  logger.info('Update shipment webhook -  increaseExtraCharges', {
    activeExtraCharges,
    totalSell,
    paidAmountWithActiveExtraCharges,
    difference,
  });
  if (difference <= 0) {
    return;
  }
  const activeExtraChargesSorted = activeExtraCharges.sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );

  const lastExtraCharge = activeExtraChargesSorted[activeExtraChargesSorted.length - 1];
  try {
    await db
      .update(extraCharges)
      .set({
        additionalCharge: roundToTwoDigitsAfterComma(
          difference + (lastExtraCharge.additionalCharge || 0),
        ),
      })
      .where(eq(extraCharges.id, lastExtraCharge.id));
  } catch (error) {
    logger.error(`<increaseExtraCharges> - error ${JSON.stringify(error)}`);
  }
};

/**
 * Get current shipment status
 * @param status string
 * @returns string
 */
export const getCurrentShipmentStatus = (status: string): string => {
  if (status === shipmentStatuses.canceled) {
    return status;
  }

  if (shipmentStatusesToChange.includes(status)) {
    return shipmentStatuses.committed;
  }

  return status;
};

/**
 * Get shipment payment status
 * @param shipmentHaveActiveExtraCharges boolean
 * @param shipmentTransactions any
 * @param status string
 * @returns string
 */
export const getShipmentPaymentStatus = (
  shipmentHaveActiveExtraCharges: boolean,
  shipmentTransactions: any,
  status: string,
): string => {
  const isRefunded =
    shipmentTransactions.length &&
    shipmentTransactions.every((transaction) => {
      return (
        transaction?.totalRefunded === transaction?.totalAmount ||
        (transaction?.totalRefunded > 0 && !transaction?.totalAmount)
      );
    });

  const isPartiallyRefunded =
    shipmentTransactions.length &&
    shipmentTransactions.some((transaction) => {
      return transaction?.totalRefunded > 0 && !transaction?.totalAmount;
    });

  const isPending =
    shipmentTransactions.length &&
    shipmentTransactions.some((transaction) => transaction?.status === DWOLLA_PENDING_STATUS);
  const unpaid = shipmentTransactions.length === 0;

  if (isRefunded) {
    return shipmentPaymentStatuses.refunded;
  }

  if (shipmentHaveActiveExtraCharges && status !== shipmentStatuses.canceled) {
    return shipmentStatuses.awaiting_payment;
  }
  if (isPartiallyRefunded) {
    return shipmentPaymentStatuses.partially_refunded;
  }
  if (status === shipmentStatuses.canceled && unpaid) {
    return shipmentPaymentStatuses.unpaid;
  }
  if (status === shipmentStatuses.canceled && !isRefunded) {
    return shipmentPaymentStatuses.awaiting_refund;
  }
  if (isPending) {
    return shipmentPaymentStatuses.pending;
  }

  return shipmentPaymentStatuses.paid;
};

/**
 * Create shipment if customer exist in FR database
 * @param shipmentBody TaiShipmentResponse
 * @returns Promise<void>
 */
export const createShipmentIfCustomerExist = async (
  shipmentBody: TaiShipmentResponse,
): Promise<void> => {
  const userData = await getFirstUserByCompanyId(
    shipmentBody.payerOrganization.organizationId.toString(),
  );
  if (!userData) {
    logger.warn(
      `Customer ${shipmentBody.payerOrganization.organizationId} not exist in Freight Rate system for creating shipment`,
    );
    return;
  }
  if (!shipmentBody.carrierList.length) {
    logger.warn(`Shipment still in draft status: ${shipmentBody.shipmentId}`);
    return;
  }

  logger.info('Shipment will be created through shipment create webhook with body:', {
    shipmentBody,
  });

  await createShipmentThroughWebhook(shipmentBody);
};

/**
 * Sync invoices for shipment
 * @param shipmentId number
 * @returns Promise<void>
 */
export const syncInvoices = async (shipmentId: number): Promise<void> => {
  const shipmentDetailsResponse = await getDetailedShipmentForInvoiceSync(Number(shipmentId));
  if (
    shipmentDetailsResponse &&
    shipmentDetailsResponse.paymentStatus === shipmentPaymentStatuses.awaiting_payment
  ) {
    await runInvoicesSync(shipmentDetailsResponse);
  }
};

export const updateShipmentFromTaiWebhook = async ({
  shipmentBody,
  currentShipmentInternalId,
  isShipmentHasActiveExtraCharges,
  shipmentTransactionsArray,
}: {
  shipmentBody: TaiShipmentResponse;
  currentShipmentInternalId: number;
  isShipmentHasActiveExtraCharges: boolean;
  shipmentTransactionsArray: ShipmentTransaction[];
}) => {
  const podSignedBy = shipmentBody.shipmentReferenceNumbers.find(
    (item) => item.referenceType === POD_SIGNED_BY_REFERENCE_TYPE,
  )?.value;
  const shipperReferenceNumber = shipmentBody.shipmentReferenceNumbers.find(
    (item) => item.referenceType === SHIPPER_REFERENCE_NUMBER,
  )?.value;
  const customerPONumber = shipmentBody.shipmentReferenceNumbers.find(
    (item) => item.referenceType === CUSTOMER_PO_NUMBER,
  )?.value;

  const pickUp = shipmentBody.stops.find((stop) => stop.stopType === FIRST_PICKUP);
  const dropOff = shipmentBody.stops.find((stop) => stop.stopType === LAST_DROP);
  const formattedPickUpCity =
    pickUp &&
    pickUp?.city.toLowerCase().charAt(0).toUpperCase() + pickUp?.city.toLowerCase().slice(1);
  const pickupLocation = pickUp && `${formattedPickUpCity}, ${pickUp.state} ${pickUp.zipCode}`;
  const formattedDropOffCity =
    dropOff &&
    dropOff?.city.toLowerCase().charAt(0).toUpperCase() + dropOff?.city.toLowerCase().slice(1);
  const dropOffLocation = dropOff && `${formattedDropOffCity}, ${dropOff.state} ${dropOff.zipCode}`;

  const shipmentStatus = getCurrentShipmentStatus(shipmentBody.status);
  const body = {
    shipmentId: shipmentBody.shipmentId,
    latitude: shipmentBody?.latitude,
    longitude: shipmentBody?.longitude,
    lastLocationUpdate: shipmentBody?.lastLocationUpdate,
    deliveryDate: dropOff?.estimatedCloseDateTime,
    companyId: shipmentBody.customer.billToOrganizationId.toString(),
    staffId: shipmentBody.customer.staffID.toString(),
    pickupLocation,
    dropOffLocation,
    stackable: shipmentBody.stackable,
    mileage: shipmentBody.mileage,
    carrierSCAC: shipmentBody.carrierList[0]?.scac,
    carrierName: shipmentBody.carrierList[0]?.name,
    totalSell: shipmentBody.totalSell,
    status: shipmentStatus,
    paymentStatus: getShipmentPaymentStatus(
      isShipmentHasActiveExtraCharges,
      shipmentTransactionsArray,
      shipmentBody.status,
    ),
    taiStatus: shipmentBody.status,
    shipmentType: shipmentBody.shipmentType,
    weightUnits: shipmentBody.weightUnits,
    dimensionUnits: shipmentBody.dimensionUnits,
    podSignedBy,
    shipperReferenceNumber,
    customerPONumber,
  };

  try {
    await db
      .update(shipments)
      .set({ ...body })
      .where(eq(shipments.id, currentShipmentInternalId))
      .execute();
  } catch (error) {
    logger.error(`<updateShipmentFromTaiWebhook> - error ${JSON.stringify(error)}`);
  }
};
