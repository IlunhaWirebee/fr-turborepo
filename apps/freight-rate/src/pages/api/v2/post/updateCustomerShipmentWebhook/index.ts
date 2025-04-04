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
  runInvoicesAndPaymentsSync,
} from '@/lib/api-helpers/shipments';
import { Shipment } from '@/server/db/schema';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { updateShipmentHubspotDeal } from '@/lib/hubspotApiHelpers';
import {
  createShipmentIfCustomerExist,
  decreaseExtraCharges,
  increaseExtraCharges,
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
    logger.info(`<updateShipmentWebhook> ${shipmentBody.shipmentId} body:`, { shipmentBody });

    const { authorization } = req.headers;

    if (authorization !== process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY) {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }

    await initUpdateShipmentWebhook(shipmentBody);

    logger.info('<updateShipmentWebhook> - shipment updated successfully', {
      shipmentId: shipmentBody.shipmentId,
    });
    // sync invoices if payment status is awaiting payment
    // in case of shipment already has payment in tai - create
    // payment in FR system and sync invoices
    runInvoicesAndPaymentsSync(shipmentBody.shipmentId, true);

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error(`<updateShipmentWebhook> - error`, { error, body: req.body });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

export const initUpdateShipmentWebhook = async (shipmentBody: TaiShipmentResponse) => {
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

  await updateShipmentHubspotDeal({
    shipment: shipmentBody,
    freightRateShipment: currentShipment,
  });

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
        return acc + item.additionalCharge;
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
    );
    return;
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
  return;
};
