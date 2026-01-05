import { TaiShipmentResponse } from '@/@types/TAI';
import {
  shipmentPaymentStatuses,
  shipmentStatuses,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import {
  createShipmentThroughWebhook,
  getShipmentByShipmentId,
  getShipmentPaidAmountFromTransactions,
  initExtraChargeLogic,
  makeStripeRefunds,
  sendAdditionalChargeEmailToCustomerWithoutLink,
  shipmentStatusesToChange,
  updateShipmentPaymentStatusByShipmentId,
} from '@/lib/api-helpers/shipments';
import { db } from '@/server/db';
import {
  ExtraCharge,
  extraCharges,
  Shipment,
  shipments,
  ShipmentTransaction,
  User,
  UserPaymentTerms,
} from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/services/logsApiProvider';
import { PAYMENT_PENDING_STATUS } from '@/constants/dwolla';
import { getFirstUserByCompanyId } from '@/lib/apiUsersHelpers';
import {
  allowedShipmentsDocuments,
  CUSTOMER_PO_NUMBER,
  FIRST_PICKUP,
  LAST_DROP,
  POD_SIGNED_BY_REFERENCE_TYPE,
  SHIPPER_REFERENCE_NUMBER,
} from '@/constants/dashboard';
import { getActiveExtraChargesByShipmentId } from '@/lib/api-helpers/extraCharges';
import { getActiveShipmentTransactionsByShipmentId } from '@/lib/api-helpers/shipmentTransactions';
import { updateShipmentHubspotDeal } from '@/lib/hubspotApiHelpers';
import { updateShipmentDocuments } from '@/lib/api-helpers/shipmentDocuments';
import { updateShipmentStops } from '@/lib/api-helpers/shipmentStops';
import { updateItemCatalogWithShipmentBody } from '@/lib/api-helpers/itemCatalog';
import {
  getLastShipmentPriceLineItemsHistoryDiff,
  syncShipmentPaymentLineItems,
} from '@/lib/api-helpers/paymentLineItems';
import { getInternalUserByStaffId } from '@/lib/api-helpers/users';
import { sendAdditionalChargeEmailToCustomer } from '@/lib/api-helpers/invoices/invoiceWebhook';
import {
  ShipmentActionType,
  updateCompanyShipmentsTotals,
} from '@/lib/api-helpers/companyShipmentsTotalsByStatus';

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
  shipmentId: number,
): Promise<void> => {
  const difference = roundToTwoDigitsAfterComma(paidAmountWithActiveExtraCharges - totalSell);

  logger.info(`<decreaseExtraCharges> ${shipmentId}`, {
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

    const activeExtraCharges = await getActiveExtraChargesByShipmentId(shipmentId);

    if (!activeExtraCharges.length) {
      await updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentPaymentStatuses.paid,
      });
      return;
    }
  } catch (error) {
    logger.error(`<decreaseExtraCharges> ${shipmentId} - error ${JSON.stringify(error)}`);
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
  shipmentId: number,
  user: User,
  currentShipment: Shipment,
): Promise<void> => {
  const difference = roundToTwoDigitsAfterComma(totalSell - paidAmountWithActiveExtraCharges);

  logger.info(`<increaseExtraCharges> ${shipmentId}`, {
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

  const lastExtraCharge = activeExtraChargesSorted[activeExtraChargesSorted.length - 1];
  try {
    const [lastLineItemsHistoryDiff] = await Promise.all([
      getLastShipmentPriceLineItemsHistoryDiff({
        shipmentId,
      }),
      db
        .update(extraCharges)
        .set({
          additionalCharge: roundToTwoDigitsAfterComma(
            difference + (lastExtraCharge.additionalCharge || 0),
          ),
        })
        .where(eq(extraCharges.id, lastExtraCharge.id)),
    ]);

    if (user.paymentTerms === UserPaymentTerms.PREPAID) {
      await sendAdditionalChargeEmailToCustomer({
        currentShipment,
        additionalCharge: roundToTwoDigitsAfterComma(difference),
        userResponse: user,
        extraChargeId: lastExtraCharge.id.toString(),
        lastLineItemsHistoryDiff,
      });
      return;
    }
    // send email notification to user about extra charge increase without payment link
    await sendAdditionalChargeEmailToCustomerWithoutLink({
      currentShipment,
      additionalCharge: roundToTwoDigitsAfterComma(difference),
      userResponse: user,
      lastLineItemsHistoryDiff,
    });
  } catch (error) {
    logger.error(`<increaseExtraCharges> ${shipmentId} - error ${JSON.stringify(error)}`);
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
    shipmentTransactions.some((transaction) => transaction?.status === PAYMENT_PENDING_STATUS);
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
 * Update shipment from TAI response
 * @param shipmentBody TaiShipmentResponse
 * @param currentShipmentInternalId number
 * @param isShipmentHasActiveExtraCharges boolean
 * @param shipmentTransactionsArray ShipmentTransaction[]
 * @returns Promise<void>
 */
export const updateShipmentFromTaiResponse = async ({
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
    logger.error(
      `<updateShipmentFromTaiWebhook> ${shipmentBody.shipmentId} - error ${JSON.stringify(error)}`,
    );
  }
};

/**
 * Update shipment webhook
 * @param shipmentBody TaiShipmentResponse
 * @returns Promise<void>
 */
export const initInternalShipmentUpdate = async (shipmentBody: TaiShipmentResponse) => {
  const currentShipment: Shipment | undefined = await getShipmentByShipmentId(
    shipmentBody.shipmentId,
  );

  if (!currentShipment) {
    logger.info(
      `<updateShipmentWebhook> - Shipment ${shipmentBody.shipmentId} not found. We will create the shipment if customer exist in system`,
    );
    await createShipmentIfCustomerExist(shipmentBody);
    return;
  }

  const [shipmentActiveExtraCharges, shipmentTransactionsArray, internalUser] = await Promise.all([
    getActiveExtraChargesByShipmentId(shipmentBody.shipmentId),
    getActiveShipmentTransactionsByShipmentId(shipmentBody.shipmentId),
    getInternalUserByStaffId(shipmentBody.customer.staffID.toString()),
  ]);

  const filteredShipmentsDocuments = shipmentBody.attachments.filter((attachment) =>
    allowedShipmentsDocuments.includes(attachment.attachmentType),
  );

  await Promise.all([
    updateShipmentFromTaiResponse({
      shipmentBody,
      currentShipmentInternalId: currentShipment.id,
      isShipmentHasActiveExtraCharges: !!shipmentActiveExtraCharges.length,
      shipmentTransactionsArray,
    }),
    updateCompanyShipmentsTotals({
      taiShipment: shipmentBody,
      actionType: ShipmentActionType.UPDATE,
      hubspotCompanyId: internalUser.hubspotCompanyId,
      taiShipmentStatusBeforeUpdate: currentShipment.taiStatus,
    }),
    updateItemCatalogWithShipmentBody(shipmentBody, currentShipment.id),
    updateShipmentDocuments(shipmentBody.shipmentId, filteredShipmentsDocuments),
    updateShipmentStops(shipmentBody.shipmentId, shipmentBody.stops),
    updateShipmentHubspotDeal({
      shipment: shipmentBody,
      freightRateShipment: currentShipment,
    }),
    syncShipmentPaymentLineItems({
      shipmentId: shipmentBody.shipmentId,
      companyId: shipmentBody.payerOrganization.organizationId,
    }),
  ]);

  if (shipmentBody.status === shipmentStatuses.canceled) {
    logger.info(
      `<updateShipmentWebhook> - Making stripe refund for shipment ${shipmentBody.shipmentId}`,
    );
    await makeStripeRefunds(shipmentBody.shipmentId);
    return;
  }

  const shipmentPaidAmount = getShipmentPaidAmountFromTransactions(shipmentTransactionsArray);

  logger.info(`<updateShipmentWebhook> ${shipmentBody.shipmentId} -  shipmentPaidAmount:`, {
    shipmentPaidAmount,
  });

  const activeExtraChargesSum = shipmentActiveExtraCharges.length
    ? shipmentActiveExtraCharges.reduce((acc, item) => {
        if (!item?.additionalCharge) {
          return acc;
        }
        return roundToTwoDigitsAfterComma(acc + item.additionalCharge);
      }, 0)
    : 0;

  logger.info(`<updateShipmentWebhook> ${shipmentBody.shipmentId} -  activeExtraChargesSum:`, {
    activeExtraChargesSum,
  });

  const paidAmountWithActiveExtraCharges = roundToTwoDigitsAfterComma(
    shipmentPaidAmount + activeExtraChargesSum,
  );

  if (shipmentPaidAmount === shipmentBody.totalSell && !activeExtraChargesSum) {
    logger.info(
      `<updateShipmentWebhook> ${shipmentBody.shipmentId}: shipmentBody.totalSell ${shipmentBody.totalSell} equal to shipmentPaidAmount ${shipmentPaidAmount}`,
    );
    return;
  }
  logger.info(`<updateShipmentWebhook> ${shipmentBody.shipmentId}: -  activeExtraChargesSum:`, {
    activeExtraChargesSum,
  });

  logger.info(
    `<updateShipmentWebhook> ${shipmentBody.shipmentId}: - paidAmountWithActiveExtraCharges:`,
    {
      paidAmountWithActiveExtraCharges,
    },
  );

  if (paidAmountWithActiveExtraCharges === shipmentBody.totalSell) {
    logger.info(
      `<updateShipmentWebhook> ${shipmentBody.shipmentId}: shipmentBody.totalSell ${shipmentBody.totalSell} equal to paidAmountWithActiveExtraCharges ${paidAmountWithActiveExtraCharges}`,
    );
    return;
  }

  if (activeExtraChargesSum && shipmentBody.totalSell < paidAmountWithActiveExtraCharges) {
    await decreaseExtraCharges(
      shipmentActiveExtraCharges,
      shipmentBody.totalSell,
      paidAmountWithActiveExtraCharges,
      shipmentBody.shipmentId,
    );
    return;
  }
  if (activeExtraChargesSum && shipmentBody.totalSell > paidAmountWithActiveExtraCharges) {
    await increaseExtraCharges(
      shipmentActiveExtraCharges,
      shipmentBody.totalSell,
      paidAmountWithActiveExtraCharges,
      shipmentBody.shipmentId,
      internalUser,
      currentShipment,
    );
    return;
  }
  logger.info(
    `<updateShipmentWebhook> ${shipmentBody.shipmentId}:shipmentBody.totalSell ${shipmentBody.totalSell} greater than paidAmountWithActiveExtraCharges ${paidAmountWithActiveExtraCharges}`,
  );
  if (shipmentBody.totalSell > paidAmountWithActiveExtraCharges) {
    await initExtraChargeLogic(
      shipmentBody,
      currentShipment,
      shipmentPaidAmount,
      false,
      activeExtraChargesSum,
      shipmentBody?.invoiceId,
    );
  }
  return;
};
