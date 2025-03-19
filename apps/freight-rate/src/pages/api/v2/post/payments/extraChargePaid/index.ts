import { TaiInvoice } from '@/@types/Shipments';
import { TaiShipmentResponse } from '@/@types/TAI';
import { Auth0_TokenUserData } from '@/@types/main';
import {
  shipmentPaymentStatuses,
  shipmentStatuses,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { apiHelpers } from '@/lib/apiHelpers';
import { initTransactionsInTaiInvoice } from '@/lib/apiPaymentHelpers';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { db } from '@/server/db';
import {
  ExtraCharge,
  extraCharges,
  shipments,
  ShipmentTransaction,
  shipmentTransactions,
} from '@/server/db/schema';
import { and, eq, inArray, isNull, not, or } from 'drizzle-orm';
import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import { sendDwollaTransactionEmail } from '@/lib/api-helpers/shipments';
import { excludedStatuses } from '@/constants/dwolla';
import { ExtraChargePaidBody } from '@/@types/ExtraCharge';
import { saveStripeTransaction } from '@/lib/apiDrizzleHelpers';
import { StripeTransactionStatuses } from '@/constants/stripe';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const {
      extraChargeId,
      extraChargeType,
      shipmentId,
      paidAmount,
      paymentIntent,
      taiShipmentStatus,
      isFirstShipmentPayment,
      dwollaTransactionId,
      shipmentCustomerId,
    }: ExtraChargePaidBody = req.body;

    logger.info('Extra charge paid body', req.body);

    if (!extraChargeId || !extraChargeType || !shipmentId || !paidAmount || !taiShipmentStatus) {
      return res.status(400).json({ error: 'Invalid request', success: false });
    }

    const { authMiddleware } = apiHelpers();
    const { updateShipmentStatusToReady, getTaiShipmentInvoices, getTaiShipment } = taiApiHelpers();

    const userData: Auth0_TokenUserData = await authMiddleware(req, res);

    const companyId =
      userData.isGodUser && shipmentCustomerId ? shipmentCustomerId : userData.customerId;

    if (dwollaTransactionId) {
      sendDwollaTransactionEmail(shipmentId, dwollaTransactionId, userData);
    }

    const allowUpdateShipmentStatusToReady =
      taiShipmentStatus === shipmentStatuses.committed ||
      taiShipmentStatus === shipmentStatuses.quote ||
      taiShipmentStatus === shipmentStatuses.quoted ||
      taiShipmentStatus === shipmentStatuses.booked;

    if (paymentIntent) {
      await saveStripeTransaction(paymentIntent, companyId as string, shipmentId, userData);
    }

    const [activeExtraCharges, shipmentInvoices, taiShipmentData, pendingShipmentTransaction]: [
      ExtraCharge[],
      TaiInvoice[],
      TaiShipmentResponse,
      ShipmentTransaction[],
    ] = await Promise.all([
      db
        .select()
        .from(extraCharges)
        .where(and(eq(extraCharges.shipmentId, shipmentId), eq(extraCharges.status, 'Pending'))),
      getTaiShipmentInvoices(shipmentId),
      getTaiShipment(shipmentId),
      db
        .select()
        .from(shipmentTransactions)
        .where(
          and(
            eq(shipmentTransactions.shipmentId, shipmentId),
            eq(shipmentTransactions.status, StripeTransactionStatuses.Pending),
          ),
        ),
    ]);
    const shipmentHavePendingTransaction = !!pendingShipmentTransaction.length;

    const shipmentPaymentStatus =
      activeExtraCharges.length > 1 && !isFirstShipmentPayment
        ? shipmentStatuses.awaiting_payment
        : shipmentHavePendingTransaction
        ? shipmentPaymentStatuses.pending
        : shipmentPaymentStatuses.paid;

    if (shipmentInvoices.length) {
      const [shipmentTransactionsNotAddedToInvoice] = await Promise.all([
        db
          .select()
          .from(shipmentTransactions)
          .where(
            and(
              eq(shipmentTransactions.shipmentId, shipmentId),
              eq(shipmentTransactions.isAddedToTaiInvoice, false),
              or(
                isNull(shipmentTransactions.status),
                not(inArray(shipmentTransactions.status, excludedStatuses)),
              ),
            ),
          ),
        updateExtraChargesStatus(extraChargeId, isFirstShipmentPayment, activeExtraCharges),
        db
          .update(shipments)
          .set({
            paidAmount: paidAmount,
            status: allowUpdateShipmentStatusToReady ? 'Ready' : taiShipmentData.status,
            taiStatus: allowUpdateShipmentStatusToReady ? 'Ready' : taiShipmentData.status,
            paymentStatus: shipmentPaymentStatus,
          })
          .where(eq(shipments.shipmentId, shipmentId)),
      ]);

      await shipmentInvoices.reduce(async (accPromise, invoice) => {
        return accPromise.then(async () => {
          if (invoice.totalAmount === invoice.totalAmountApplied) {
            return;
          }
          logger.info('invoice.totalAmount', {
            totalAmount: invoice.totalAmount,
            totalAmountApplied: invoice.totalAmountApplied,
          });

          await initTransactionsInTaiInvoice(shipmentTransactionsNotAddedToInvoice, invoice);
        });
      }, Promise.resolve());

      if (allowUpdateShipmentStatusToReady) {
        updateShipmentStatusToReady(shipmentId);
      }

      return res.status(200).json({
        success: true,
        position: 'invoice present',
      });
    }

    await Promise.all([
      updateExtraChargesStatus(extraChargeId, isFirstShipmentPayment, activeExtraCharges),
      db
        .update(shipments)
        .set({
          status: allowUpdateShipmentStatusToReady ? 'Ready' : taiShipmentData.status,
          taiStatus: allowUpdateShipmentStatusToReady ? 'Ready' : taiShipmentData.status,
          paymentStatus: shipmentPaymentStatus,
          paidAmount: paidAmount,
        })
        .where(eq(shipments.shipmentId, shipmentId)),
    ]);

    if (allowUpdateShipmentStatusToReady) {
      updateShipmentStatusToReady(shipmentId);
    }
    return res.status(200).json({
      success: true,
      position: 'end',
    });
  } catch (error: any) {
    logger.error('Extra charge error', error);
    if (error.message === 'unauthorized') {
      return res.status(401).json({ error: 'Unauthorized', success: false });
    }
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

const updateExtraChargesStatus = async (
  extraChargeId: number,
  isFirstShipmentPayment: boolean,
  activeExtraCharges: any[],
) => {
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
};
