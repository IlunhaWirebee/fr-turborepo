import { Auth0_TokenUserData } from '@/@types/main';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { apiHelpers } from '@/lib/apiHelpers';
import {
  getDetailedShipmentForInvoiceSync,
  getShipmentPaymentStatusFromTransactions,
  runInvoicesSync,
} from '@/lib/api-helpers/shipments';
import { db } from '@/server/db';
import { shipments } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { DWOLLA_CANCELLED_STATUS, DWOLLA_FAILED_STATUS } from '@/constants/dwolla';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  try {
    const { authMiddleware } = apiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);
    const companyId = userData.customerId;
    const { shipmentId } = req.query;

    const shipmentDetailsResponse = await getDetailedShipmentForInvoiceSync(Number(shipmentId));

    if (!shipmentDetailsResponse) {
      return res.status(404).json({ error: 'Shipment not found', success: false });
    }
    if (shipmentDetailsResponse.companyId !== companyId && userData?.isGodUser !== 'true') {
      return res.status(404).json({ error: `'An error occurred`, success: false });
    }

    const shipment = shipmentDetailsResponse;

    if (shipment.paymentStatus === shipmentPaymentStatuses.awaiting_payment) {
      await runInvoicesSync(shipment);
    }

    let updatedShipmentDetails = await db.query.shipments.findMany({
      with: {
        extraCharges: true,
        transactions: true,
        priceLineItems: true,
      },
      where: eq(shipments.shipmentId, Number(shipmentId)),
    });

    const updatedShipment = { ...updatedShipmentDetails[0] };

    const priceLineItems = updatedShipment?.priceLineItems;

    const shipmentPaymentStatus = updatedShipment.paymentStatus
      ? updatedShipment.paymentStatus
      : getShipmentPaymentStatusFromTransactions(updatedShipment);

    const paidAmount = updatedShipment.transactions.reduce((acc: number, transaction: any) => {
      if (
        transaction.status === DWOLLA_CANCELLED_STATUS ||
        transaction.status === DWOLLA_FAILED_STATUS
      ) {
        return acc;
      }
      return acc + transaction.totalAmount;
    }, 0);
    const firstPaidAmount = getFirstPaidAmount(updatedShipment.transactions);
    if (!priceLineItems.length) {
      return res.status(200).json({
        success: true,
        paymentDetails: {
          extraCharges: updatedShipment.extraCharges,
          transactions: updatedShipment.transactions,
          paymentStatus: shipmentPaymentStatus,
          paidAmount,
          firstPaidAmount,
          priceLineItems: [],
        },
      });
    }

    priceLineItems.sort((a, b) => {
      const firstAmount = a.amount === null ? 0 : a.amount;
      const secondAmount = b.amount === null ? 0 : b.amount;
      return secondAmount - firstAmount;
    });

    return res.status(200).json({
      success: true,
      paymentDetails: {
        extraCharges: updatedShipment.extraCharges,
        transactions: updatedShipment.transactions,
        paymentStatus: shipmentPaymentStatus,
        paidAmount,
        firstPaidAmount,
        priceLineItems,
      },
    });
  } catch (error: any) {
    logger.error('Get shipment payment details error', error);

    if (error.message.toLowerCase() === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const getFirstPaidAmount = (transactions: Array<any>): number => {
  if (!transactions.length) {
    return 0;
  }
  const earliestTransaction = transactions.reduce(function (pre, cur) {
    return Date.parse(pre.createdAt) > Date.parse(cur.createdAt) ? cur : pre;
  });
  if (
    earliestTransaction.status === DWOLLA_CANCELLED_STATUS ||
    earliestTransaction.status === DWOLLA_FAILED_STATUS
  ) {
    return 0;
  }

  return earliestTransaction.totalAmount;
};
