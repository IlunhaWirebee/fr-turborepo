import { TaiShipmentResponse } from '@/@types/TAI';
import {
  shipmentPaymentStatuses,
  shipmentStatuses,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import {
  CUSTOMER_PO_NUMBER,
  FIRST_PICKUP,
  LAST_DROP,
  POD_SIGNED_BY_REFERENCE_TYPE,
  SHIPPER_REFERENCE_NUMBER,
  allowedShipmentsDocuments,
} from '@/constants/dashboard';
import {
  updateItemCatalogData,
  updateShipmentDocuments,
  updateShipmentStops,
} from '@/lib/apiDrizzleHelpers';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import {
  createShipmentThroughWebhook,
  getDetailedShipmentForInvoiceSync,
  getShipmentByShipmentId,
  getShipmentPaidAmountFromTransactions,
  initExtraChargeLogic,
  makeStripeRefunds,
  runInvoicesSync,
  shipmentStatusesToChange,
} from '@/lib/api-helpers/shipments';
import { db } from '@/server/db';
import {
  ExtraCharge,
  extraCharges,
  Shipment,
  shipments,
  ShipmentTransaction,
  shipmentTransactions,
} from '@/server/db/schema';
import { and, eq, inArray, isNull, not, or } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { DWOLLA_PENDING_STATUS, excludedStatuses } from '@/constants/dwolla';
import { updateShipmentHubspotDeal } from '@/lib/hubspotApiHelpers';
import { getFirstUserByCompanyId } from '@/lib/apiUsersHelpers';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const shipmentBody: TaiShipmentResponse = req.body;
    logger.info('Shipment body update webhook:', { shipmentBody });

    const { authorization } = req.headers;

    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    const currentShipment: Shipment | undefined = await getShipmentByShipmentId(
      shipmentBody.shipmentId,
    );

    if (!currentShipment) {
      createShipmentIfCustomerExist(shipmentBody);
      return res.status(200).json({
        message: 'Shipment not found. We will create the shipment if customer exist in system',
        success: true,
      });
    }

    await updateShipmentHubspotDeal({
      shipment: shipmentBody,
      freightRateShipment: currentShipment,
    });

    // sync invoices if payment status is awaiting payment
    // in case of shipment already has payment in tai - create
    // payment in FR system and sync invoices
    await syncInvoices(shipmentBody.shipmentId);

    if (shipmentBody.status === shipmentStatuses.canceled) {
      logger.info(`Making stripe refund for shipment ${shipmentBody.shipmentId}`);
      makeStripeRefunds(shipmentBody.shipmentId);
    }

    // here we got nothing
    const activeExtraCharges: ExtraCharge[] = await db
      .select()
      .from(extraCharges)
      .where(
        and(
          eq(extraCharges.shipmentId, shipmentBody.shipmentId),
          eq(extraCharges.status, 'Pending'),
        ),
      );
    // there is we got our transaction
    const shipmentTransactionsArray: ShipmentTransaction[] = await db
      .select()
      .from(shipmentTransactions)
      .where(
        and(
          eq(shipmentTransactions.shipmentId, shipmentBody.shipmentId),
          or(
            isNull(shipmentTransactions.status),
            not(inArray(shipmentTransactions.status, excludedStatuses)),
          ),
        ),
      );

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
    const dropOffLocation =
      dropOff && `${formattedDropOffCity}, ${dropOff.state} ${dropOff.zipCode}`;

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
        !!activeExtraCharges.length,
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

    const filteredShipmentsDocuments = shipmentBody.attachments.filter((attachment) =>
      allowedShipmentsDocuments.includes(attachment.attachmentType),
    );

    await Promise.all([
      db
        .update(shipments)
        .set({ ...body })
        .where(eq(shipments.id, currentShipment.id)),
      updateItemCatalogData(shipmentBody, currentShipment.id),
      updateShipmentDocuments(shipmentBody.shipmentId, filteredShipmentsDocuments),
      updateShipmentStops(shipmentBody.shipmentId, shipmentBody.stops),
    ]);

    const shipmentActiveExtraCharges: ExtraCharge[] = await db
      .select()
      .from(extraCharges)
      .where(
        and(
          eq(extraCharges.shipmentId, shipmentBody.shipmentId),
          eq(extraCharges.status, 'Pending'),
        ),
      );

    const shipmentPaidAmount = getShipmentPaidAmountFromTransactions(shipmentTransactionsArray);

    logger.info('Update shipment webhook -  shipmentPaidAmount:', { shipmentPaidAmount });

    if (shipmentBody.status === shipmentStatuses.canceled) {
      return res.status(200).json({
        success: true,
        message: 'Shipment updated successfully',
      });
    }

    if (shipmentPaidAmount === shipmentBody.totalSell) {
      return res.status(200).json({
        success: true,
        message: 'Shipment updated successfully',
      });
    }

    const activeExtraChargesSum = shipmentActiveExtraCharges.length
      ? shipmentActiveExtraCharges.reduce((acc, item) => {
          if (!item?.additionalCharge) {
            return acc;
          }
          return acc + item.additionalCharge;
        }, 0)
      : 0;
    logger.info('Update shipment webhook -  activeExtraChargesSum:', { activeExtraChargesSum });

    const paidAmountWithActiveExtraCharges = roundToTwoDigitsAfterComma(
      shipmentPaidAmount + activeExtraChargesSum,
    );

    logger.info('Update shipment webhook -  paidAmountWithActiveExtraCharges:', {
      paidAmountWithActiveExtraCharges,
    });

    if (paidAmountWithActiveExtraCharges === shipmentBody.totalSell) {
      return res.status(200).json({
        success: true,
        message: 'Shipment updated successfully',
      });
    }

    if (activeExtraChargesSum && shipmentBody.totalSell < paidAmountWithActiveExtraCharges) {
      await decreaseExtraCharges(
        activeExtraCharges,
        shipmentBody.totalSell,
        paidAmountWithActiveExtraCharges,
      );
    }
    if (activeExtraChargesSum && shipmentBody.totalSell > paidAmountWithActiveExtraCharges) {
      await increaseExtraCharges(
        activeExtraCharges,
        shipmentBody.totalSell,
        paidAmountWithActiveExtraCharges,
      );
      return res.status(200).json({
        success: true,
      });
    }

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

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error(`Shipment update webhook error`, { error, body: req.body });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
const decreaseExtraCharges = async (
  activeExtraCharges: ExtraCharge[],
  totalSell: number,
  paidAmountWithActiveExtraCharges: number,
) => {
  const difference = roundToTwoDigitsAfterComma(paidAmountWithActiveExtraCharges - totalSell);
  logger.info('Update shipment webhook -  decreaseExtraCharges', {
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
  let remainingDifference = difference;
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
};
const increaseExtraCharges = async (
  activeExtraCharges: ExtraCharge[],
  totalSell: number,
  paidAmountWithActiveExtraCharges: number,
) => {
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

  await db
    .update(extraCharges)
    .set({
      additionalCharge: roundToTwoDigitsAfterComma(
        difference + (lastExtraCharge.additionalCharge || 0),
      ),
    })
    .where(eq(extraCharges.id, lastExtraCharge.id));
};

const getCurrentShipmentStatus = (status: string): string => {
  if (status === shipmentStatuses.canceled) {
    return status;
  }

  if (shipmentStatusesToChange.includes(status)) {
    return shipmentStatuses.committed;
  }

  return status;
};
const getShipmentPaymentStatus = (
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

const createShipmentIfCustomerExist = async (shipmentBody: TaiShipmentResponse): Promise<void> => {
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

const syncInvoices = async (shipmentId: number): Promise<void> => {
  const shipmentDetailsResponse = await getDetailedShipmentForInvoiceSync(Number(shipmentId));
  if (
    shipmentDetailsResponse &&
    shipmentDetailsResponse.paymentStatus === shipmentPaymentStatuses.awaiting_payment
  ) {
    await runInvoicesSync(shipmentDetailsResponse);
  }
};
