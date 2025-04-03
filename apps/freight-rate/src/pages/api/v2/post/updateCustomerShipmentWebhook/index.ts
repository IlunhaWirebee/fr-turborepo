import { TaiShipmentResponse } from '@/@types/TAI';
import { shipmentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { allowedShipmentsDocuments } from '@/constants/dashboard';
import {
  updateItemCatalogData,
  updateShipmentDocuments,
  updateShipmentStops,
} from '@/lib/apiDrizzleHelpers';
import { roundToTwoDigitsAfterComma } from '@/lib/helpers';
import {
  getShipmentByShipmentId,
  getShipmentPaidAmountFromTransactions,
  initExtraChargeLogic,
  makeStripeRefunds,
} from '@/lib/api-helpers/shipments';
import { Shipment } from '@/server/db/schema';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { updateShipmentHubspotDeal } from '@/lib/hubspotApiHelpers';
import {
  createShipmentIfCustomerExist,
  decreaseExtraCharges,
  increaseExtraCharges,
  syncInvoices,
  updateShipmentFromTaiWebhook,
} from '@/lib/api-helpers/shipments/updateShipmentTaiWebhook';
import { getActiveExtraChargesByShipmentId } from '@/lib/api-helpers/extraCharges';
import { getActiveShipmentTransactionsByShipmentId } from '@/lib/api-helpers/shipmentTransactions';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const shipmentBody: TaiShipmentResponse = req.body;
    logger.info('<updateShipmentWebhook> body:', { shipmentBody });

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

    await Promise.all([
      updateShipmentHubspotDeal({
        shipment: shipmentBody,
        freightRateShipment: currentShipment,
      }),
      // sync invoices if payment status is awaiting payment
      // in case of shipment already has payment in tai - create
      // payment in FR system and sync invoices
      syncInvoices(shipmentBody.shipmentId),
    ]);

    if (shipmentBody.status === shipmentStatuses.canceled) {
      logger.info(
        `<updateShipmentWebhook> - Making stripe refund for shipment ${shipmentBody.shipmentId}`,
      );
      await makeStripeRefunds(shipmentBody.shipmentId);
    }

    const [shipmentActiveExtraCharges, shipmentTransactionsArray] = await Promise.all([
      getActiveExtraChargesByShipmentId(shipmentBody.shipmentId),
      getActiveShipmentTransactionsByShipmentId(shipmentBody.shipmentId),
    ]);

    const filteredShipmentsDocuments = shipmentBody.attachments.filter((attachment) =>
      allowedShipmentsDocuments.includes(attachment.attachmentType),
    );

    await Promise.all([
      updateShipmentFromTaiWebhook({
        shipmentBody,
        currentShipmentInternalId: currentShipment.id,
        isShipmentHasActiveExtraCharges: !!shipmentActiveExtraCharges.length,
        shipmentTransactionsArray,
      }),
      updateItemCatalogData(shipmentBody, currentShipment.id),
      updateShipmentDocuments(shipmentBody.shipmentId, filteredShipmentsDocuments),
      updateShipmentStops(shipmentBody.shipmentId, shipmentBody.stops),
    ]);

    const shipmentPaidAmount = getShipmentPaidAmountFromTransactions(shipmentTransactionsArray);

    logger.info('<updateShipmentWebhook> -  shipmentPaidAmount:', { shipmentPaidAmount });

    if (shipmentBody.status === shipmentStatuses.canceled) {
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
    logger.info('<updateShipmentWebhook> -  activeExtraChargesSum:', { activeExtraChargesSum });

    const paidAmountWithActiveExtraCharges = roundToTwoDigitsAfterComma(
      shipmentPaidAmount + activeExtraChargesSum,
    );

    logger.info(
      `<updateShipmentWebhook> shipmentId - ${shipmentBody.shipmentId}: -  activeExtraChargesSum:`,
      { activeExtraChargesSum },
    );

    if (shipmentPaidAmount === shipmentBody.totalSell && !activeExtraChargesSum) {
      logger.info(
        `<updateShipmentWebhook> shipmentId - ${shipmentBody.shipmentId}: shipmentBody.totalSell ${shipmentBody.totalSell} equal to shipmentPaidAmount ${shipmentPaidAmount}`,
      );
      return res.status(200).json({
        success: true,
        message: 'Shipment updated successfully',
      });
    }

    logger.info('<updateShipmentWebhook> -  paidAmountWithActiveExtraCharges:', {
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
        shipmentActiveExtraCharges,
        shipmentBody.totalSell,
        paidAmountWithActiveExtraCharges,
      );
    }
    if (activeExtraChargesSum && shipmentBody.totalSell > paidAmountWithActiveExtraCharges) {
      await increaseExtraCharges(
        shipmentActiveExtraCharges,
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
    logger.error(`<updateShipmentWebhook> - error`, { error, body: req.body });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};
