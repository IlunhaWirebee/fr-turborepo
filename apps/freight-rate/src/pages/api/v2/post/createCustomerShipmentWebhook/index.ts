import { TaiShipmentResponse } from '@/@types/TAI';
import {
  shipmentPaymentStatuses,
  shipmentStatuses,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import {
  CUSTOMER_PO_NUMBER,
  FIRST_PICKUP,
  LAST_DROP,
  SHIPPER_REFERENCE_NUMBER,
  allowedShipmentsDocuments,
} from '@/constants/dashboard';

import {
  createInternalShipment,
  CUSTOM_REFERENCE_NUMBER_3,
  getCompanyPreviousShipmentsCount,
  getShipmentByShipmentId,
  initExtraChargeLogic,
  updateMileageByShipmentId,
} from '@/lib/api-helpers/shipments';
import { User } from '@/server/db/schema';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { createHubspotDeal } from '@/lib/hubspotApiHelpers';
import { getFirstUserByCompanyId } from '@/lib/apiUsersHelpers';
import { updateShipmentDocuments } from '@/lib/api-helpers/shipmentDocuments';
import { updateShipmentStops } from '@/lib/api-helpers/shipmentStops';
import { insertItemCatalogFromShipmentBody } from '@/lib/api-helpers/itemCatalog';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { createShipmentPaymentLineItems } from '@/lib/api-helpers/paymentLineItems';
import {
  ShipmentActionType,
  updateCompanyShipmentsTotals,
} from '@/lib/api-helpers/companyShipmentsTotalsByStatus';

const BACK_OFFICE_ROLE = 'backOffice';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  try {
    const shipmentBody: TaiShipmentResponse = req.body;
    logger.info('Create shipment body', { shipmentBody: JSON.stringify(shipmentBody) });

    const { authorization } = req.headers;

    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    const userData = await getFirstUserByCompanyId(
      shipmentBody.payerOrganization.organizationId.toString(),
    );
    if (!userData) {
      logger.warn(
        `Customer ${shipmentBody.payerOrganization.organizationId} not exist in Freight Rate system for creating shipment`,
      );
      return res.status(200).json({
        success: false,
      });
    }

    createTaiShipmentInFR({ shipmentBody, user: userData });

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

async function createTaiShipmentInFR({
  shipmentBody,
  user,
}: {
  shipmentBody: TaiShipmentResponse;
  user: User;
}): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 70_000));
  const { updateShipmentReferenceNumbers } = taiApiHelpers();

  try {
    if (!shipmentBody.carrierList.length) {
      logger.warn("Shipment doesn't have selected carrier: ", {
        shipmentId: shipmentBody.shipmentId,
      });
      return;
    }
    if (!shipmentBody.totalSell) {
      logger.warn('Shipment totalSell equal to 0', {
        shipmentId: shipmentBody.shipmentId,
        totalSell: shipmentBody.totalSell,
      });
      return;
    }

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
    const body = {
      shipmentId: shipmentBody.shipmentId,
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
      priceTotal: null,
      paidAmount: 0,
      status:
        shipmentBody.status === shipmentStatuses.booked
          ? shipmentStatuses.committed
          : shipmentBody.status,
      taiStatus: shipmentBody.status,
      shipmentType: shipmentBody.shipmentType,
      weightUnits: shipmentBody.weightUnits,
      dimensionUnits: shipmentBody.dimensionUnits,
      shipperReferenceNumber,
      customerPONumber,
      createdByRole: BACK_OFFICE_ROLE,
      paymentStatus: shipmentPaymentStatuses.awaiting_payment,
    };

    const shipmentExist = await getShipmentByShipmentId(shipmentBody.shipmentId);

    if (!!shipmentExist) {
      await Promise.all([
        saveShipmentTotals(shipmentBody, user.hubspotCompanyId),
        updateMileageByShipmentId({
          shipmentId: shipmentBody.shipmentId,
          mileage: shipmentBody.mileage,
        }),
      ]);

      await updateShipmentStops(shipmentBody.shipmentId, shipmentBody.stops);
      if (!shipmentExist.hubspotDealId) {
        await createHubspotDeal({ shipment: shipmentBody, user });
      }
      return;
    }

    const previousCustomerShipmentsCount =
      (await getCompanyPreviousShipmentsCount(body.companyId)) || 0;

    const insertId = await createInternalShipment({
      ...body,
      initialTaiShipmentJson: shipmentBody,
      createdShipmentNumberPosition: previousCustomerShipmentsCount + 1,
    });

    const filteredShipmentsDocuments = shipmentBody?.attachments
      ? shipmentBody.attachments.filter((attachment) =>
          allowedShipmentsDocuments.includes(attachment.attachmentType),
        )
      : [];

    await Promise.allSettled([
      saveShipmentTotals(shipmentBody, user.hubspotCompanyId),
      updateShipmentReferenceNumbers({
        shipmentId: shipmentBody.shipmentId,
        shipmentReferenceNumbers: [
          {
            referenceType: CUSTOM_REFERENCE_NUMBER_3,
            value: (previousCustomerShipmentsCount + 1).toString(),
          },
        ],
      }),
      createHubspotDeal({ shipment: shipmentBody, user }),
      insertItemCatalogFromShipmentBody({
        shipmentBody,
        insertId,
        companyId: shipmentBody.customer.billToOrganizationId.toString(),
        staffId: shipmentBody.customer.staffID.toString(),
      }),
      updateShipmentDocuments(shipmentBody.shipmentId, filteredShipmentsDocuments),
      updateShipmentStops(shipmentBody.shipmentId, shipmentBody.stops),
      createShipmentPaymentLineItems({
        shipmentId: shipmentBody.shipmentId,
        companyId: shipmentBody.payerOrganization.organizationId,
      }),
    ]);

    const currentShipment = await getShipmentByShipmentId(shipmentBody.shipmentId);

    await initExtraChargeLogic(shipmentBody, currentShipment!, 0, true);
    logger.info('Shipment created successfully from backOffice', {
      shipmentId: shipmentBody.shipmentId,
    });
  } catch (error: any) {
    logger.error('Error while shipment creation in FR', error);
    return;
  }
}

async function saveShipmentTotals(taiShipment: TaiShipmentResponse, hubspotCompanyId: string) {
  if (!taiShipment) {
    logger.error(`<saveShipmentTotals>: Missing taiShipment for shipment creation totals`);
    return;
  }
  await updateCompanyShipmentsTotals({
    taiShipment,
    actionType: ShipmentActionType.CREATE,
    hubspotCompanyId,
  });
}
