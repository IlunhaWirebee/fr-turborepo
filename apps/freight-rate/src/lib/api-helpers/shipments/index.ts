import {
  shipmentPaymentStatuses,
  shipmentStatuses,
} from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { db } from '@/server/db';
import {
  ExtraCharge,
  invoices,
  Shipment,
  ShipmentInsert,
  shipments,
  shipmentsPriceLineItems,
  ShipmentTransaction,
  shipmentTransactions,
  User,
} from '@/server/db/schema';
import { and, eq, isNotNull, isNull, ne, or, sql } from 'drizzle-orm';
import { TaiShipmentResponse } from '@/@types/TAI';

import { ExtraChargeEmailBody } from '@/@types/EmailTemplates';

import axios from 'axios';
import { FIRST_PICKUP, LAST_DROP } from '@/constants/dashboard';

import { StripePaymentIntentStatuses } from '@/@types/Payments';
import {
  cancelStripePaymentIntent,
  createStripeRefund,
  getStripeChargeInfo,
} from '@/lib/api-helpers/stripe';
import {
  ShipmentDetailedResponse,
  ShipmentExtraChargeTypes,
  ShipmentList,
  ShipmentPaymentStatuses,
  ShipmentPriceLineItem,
  TaiInvoice,
  TaiInvoicePaymentLineItem,
  TaiInvoicePaymentResponse,
} from '@/@types/Shipments';
import { updateInternalShipment } from '@/lib/api-helpers/invoices/invoiceWebhook';
import {
  createExtraCharge,
  enableExtraChargeById,
  ExtraChargeStatus,
  getActiveExtraChargesByShipmentId,
  getExtraChargesByShipmentId,
  makeExtraChargesPaidByInvoiceId,
  makeExtraChargesPaidByShipmentId,
  updateExtraChargeStatus,
} from '@/lib/api-helpers/extraCharges';
import {
  deleteFRTransaction,
  unassignTransactionFromInvoiceById,
} from '@/lib/api-helpers/shipmentTransactions';
import { cleanAndLimitTransactionId, roundToTwoDigitsAfterComma } from '@/lib/helpers';
import { logger } from '@/lib/services/logsApiProvider';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import {
  syncTransactionsWithTaiInvoices,
  updateInvoiceData,
  type TaiSyncLogContext,
} from '@/lib/apiPaymentHelpers';
import { getInternalUserByStaffId } from '@/lib/api-helpers/users';
import {
  getLastShipmentPriceLineItemsHistoryDiff,
  LastShipmentPriceLineItemsHistoryDiff,
  syncShipmentPaymentLineItems,
} from '@/lib/api-helpers/paymentLineItems';
import { initInvoiceCreationLogic } from '@/lib/api-helpers/invoices';

export const shipmentStatusesToChange = [shipmentStatuses.booked];
export const afterInvoiceStatuses = [
  shipmentStatuses.delivered,
  shipmentStatuses.inTransit,
  shipmentStatuses.outForDelivery,
];
export const CUSTOM_REFERENCE_NUMBER_3 = 'Custom Reference Number 3';

/**
 * Get the payment status of a shipment based on its transactions.
 * @param {any} shipment - The shipment object.
 * @returns {string} - The payment status of the shipment.
 */
export const getShipmentPaymentStatusFromTransactions = (shipment: any): string => {
  const isRefunded = shipment?.transactions?.every(
    (transaction) => transaction.totalRefunded === transaction.totalAmount,
  );
  const haveUnpaidTransactions = shipment?.extraCharges?.some(
    (charge) => charge.status === 'Pending',
  );
  const isAwaitingPayment = shipment.status === shipmentStatuses.awaiting_payment;

  if (isRefunded) {
    return shipmentPaymentStatuses.refunded;
  }

  if (shipment.status === shipmentStatuses.canceled) {
    return shipmentPaymentStatuses.awaiting_refund;
  }

  if (haveUnpaidTransactions || isAwaitingPayment) {
    return shipmentPaymentStatuses.awaiting_payment;
  }

  return shipmentPaymentStatuses.paid;
};

/**
 * Initialize extra charge logic for a shipment.
 * @param {TaiShipmentResponse} shipmentBody - The shipment body from TAI.
 * @param {Shipment} currentShipment - The current shipment object.
 * @param {number} currentShipmentPaidAmount - The amount paid for the current shipment.
 * @param {boolean} [isFirstChargeFromBackOffice=false] - Whether it is the first charge from back office.
 * @param {number} [activeExtraChargesSum] - The sum of active extra charges.
 * @param {number} [invoiceId] - The invoice ID.
 * @returns {Promise<void>}
 */
export const initExtraChargeLogic = async (
  shipmentBody: TaiShipmentResponse,
  currentShipment: Shipment,
  currentShipmentPaidAmount: number,
  isFirstChargeFromBackOffice = false,
  activeExtraChargesSum?: number,
  invoiceId?: number,
): Promise<void> => {
  try {
    const additionalCharge = getAdditionalChargeSum(
      shipmentBody.totalSell,
      currentShipmentPaidAmount,
      activeExtraChargesSum,
    );

    const taiShipmentStatus = shipmentBody.status;
    const { shipmentId } = shipmentBody;

    logger.info(`<initExtraChargeLogic> ${shipmentId}`, {
      currentShipmentPaidAmount,
      activeExtraChargesSum,
      additionalCharge,
    });

    if (additionalCharge === 0 || additionalCharge < 1) {
      return;
    }

    const [userResponse, lastLineItemsHistoryDiff] = await Promise.all([
      getInternalUserByStaffId(shipmentBody.customer.staffID.toString()),
      getLastShipmentPriceLineItemsHistoryDiff({
        shipmentId,
      }),
      updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentStatuses.awaiting_payment,
      }),
    ]);

    if (!userResponse) {
      logger.error(`User with staffId ${shipmentBody.customer.staffID} not found`, {
        shipmentId,
      });
      return;
    }
    const { staffId, customerId, email, auth0UserId } = userResponse;

    const extraChargeType = afterInvoiceStatuses.includes(taiShipmentStatus)
      ? ShipmentExtraChargeTypes.AFTER_INVOICE
      : ShipmentExtraChargeTypes.BEFORE_INVOICE;

    const extraChargesBody = {
      shipmentId,
      companyId: customerId,
      staffId,
      auth0UserId,
      additionalCharge: additionalCharge,
      status: ShipmentPaymentStatuses.PENDING,
      type: extraChargeType,
      createdFromBackOfficeShipmentCreation: isFirstChargeFromBackOffice,
      invoiceId,
      createdBeforeMainPayment: currentShipmentPaidAmount === 0 ? true : false,
    };

    const insertId = await createExtraCharge(extraChargesBody);

    if (currentShipmentPaidAmount === 0) {
      return;
    }
    await sendAdditionalChargeEmailToCustomer(
      shipmentBody,
      currentShipment,
      additionalCharge,
      userResponse,
      insertId,
      extraChargeType,
      lastLineItemsHistoryDiff,
    );
    logger.info(`Send additional charge email to customer ${email}`, {
      shipmentId: shipmentBody.shipmentId,
      currentShipment: currentShipment,
      additionalCharge,
      userResponse: userResponse,
      insertId,
      extraChargeType,
    });
  } catch (error) {
    logger.error(`<initExtraChargeLogic> ${shipmentBody.shipmentId} error`, {
      error: JSON.stringify(error),
    });
  }
};

/**
 * Calculate the additional charge sum for a shipment.
 * @param {number} shipmentTotalSell - The total sell amount of the shipment.
 * @param {number} currentShipmentPaidAmount - The amount paid for the current shipment.
 * @param {number | undefined} activeExtraChargesSum - The sum of active extra charges.
 * @returns {number} - The additional charge sum.
 */
const getAdditionalChargeSum = (
  shipmentTotalSell: number,
  currentShipmentPaidAmount: number,
  activeExtraChargesSum: number | undefined,
) => {
  if (activeExtraChargesSum && currentShipmentPaidAmount === 0) {
    return roundToTwoDigitsAfterComma(shipmentTotalSell - activeExtraChargesSum);
  }
  if (activeExtraChargesSum && currentShipmentPaidAmount) {
    return roundToTwoDigitsAfterComma(
      shipmentTotalSell - currentShipmentPaidAmount - activeExtraChargesSum,
    );
  }
  return roundToTwoDigitsAfterComma(shipmentTotalSell - currentShipmentPaidAmount);
};

/**
 * Send an email to the customer about the additional charge.
 * @param {TaiShipmentResponse} shipmentBody - The shipment body from TAI.
 * @param {any} currentShipment - The current shipment object.
 * @param {number} additionalCharge - The additional charge amount.
 * @param {any} userResponse - The user response object.
 * @param {string} extraChargeId - The extra charge ID.
 * @param {string} extraChargeType - The type of extra charge.
 * @returns {Promise<void>}
 */
const sendAdditionalChargeEmailToCustomer = async (
  shipmentBody: TaiShipmentResponse,
  currentShipment: any,
  additionalCharge: number,
  userResponse: User,
  extraChargeId: string,
  extraChargeType: string,
  lastLineItemsHistoryDiff: LastShipmentPriceLineItemsHistoryDiff[],
) => {
  const { sendExtraChargeEmail } = sendEmailHelpers();

  const { email, firstName, lastName } = userResponse;

  const customerName = `${firstName} ${lastName}`;

  const additionalChargeSum = new Intl.NumberFormat('en-US', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(additionalCharge);

  const extraChargeBody: ExtraChargeEmailBody = {
    email,
    customerName,
    shipmentId: shipmentBody.shipmentId.toString(),
    additionalCharge: additionalChargeSum,
    pickUpLocation: currentShipment.pickupLocation,
    dropOffLocation: currentShipment.dropOffLocation,
    paymentPageLink: `${process.env.NEXT_PUBLIC_API_ENDPOINT_URL}/dashboard/all-shipments/${shipmentBody.shipmentId}?extraCharge=${extraChargeId}&type=${extraChargeType}`,
    isBeforeInvoicing: extraChargeType === 'beforeInvoice' ? true : false,
    lastLineItemsHistoryDiff,
  };

  await sendExtraChargeEmail(extraChargeBody);
};
/**
 * Send an email to the customer about the additional charge.
 * @param {Shipment} currentShipment - The current shipment object.
 * @param {number} additionalCharge - The additional charge amount.
 * @param {User} userResponse - The user response object.
 * @param {LastShipmentPriceLineItemsHistoryDiff[]} lastLineItemsHistoryDiff - The last line items history diff.
 * @returns {Promise<void>}
 */
export const sendAdditionalChargeEmailToCustomerWithoutLink = async ({
  currentShipment,
  additionalCharge,
  userResponse,
  lastLineItemsHistoryDiff,
}: {
  currentShipment: Shipment;
  additionalCharge: number;
  userResponse: User;
  lastLineItemsHistoryDiff: LastShipmentPriceLineItemsHistoryDiff[];
}) => {
  const { sendExtraChargeEmailForNetPaidShipments } = sendEmailHelpers();

  const { email, firstName, lastName } = userResponse;

  const customerName = `${firstName} ${lastName}`;

  const additionalChargeSum = new Intl.NumberFormat('en-US', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(additionalCharge);

  const extraChargeBody = {
    email,
    customerName,
    shipmentId: currentShipment.shipmentId.toString(),
    additionalCharge: additionalChargeSum,
    pickUpLocation: currentShipment.pickupLocation,
    dropOffLocation: currentShipment.dropOffLocation,
    lastLineItemsHistoryDiff,
  };
  logger.info(
    `<sendAdditionalChargeEmailToCustomerWithoutLink> ${currentShipment.shipmentId}`,
    extraChargeBody,
  );

  await sendExtraChargeEmailForNetPaidShipments(extraChargeBody);
};

/**
 * Run tai synchronization for a shipment.

 * @param {number} shipmentId - The shipment ID.
 * @param {boolean} ignoreShipmentUpdate - The transactions of the shipment.
 * @returns {Promise<void>}
 */
export const runInvoicesAndPaymentsSync = async (
  shipmentId: number,
  ignoreShipmentUpdate = false,
  syncContext: TaiSyncLogContext = {},
) => {
  const startedAt = Date.now();
  const { getTaiShipmentInvoices, getTaiInvoicePayments } = taiApiHelpers();
  const shipment = await getDetailedShipmentForInvoiceSync(Number(shipmentId));

  logger.info(`<runInvoicesAndPaymentsSync> ${shipmentId} - started`, {
    shipmentId,
    ignoreShipmentUpdate,
    syncRunId: syncContext.syncRunId || 'not_provided',
    source: syncContext.source || 'unknown',
  });

  if (!shipment || !shipment?.companyId) {
    return;
  }

  const companyId = shipment.companyId;
  const frInvoicesIds = shipment.invoices;
  const transactions = shipment.transactions;

  logger.info(`<runInvoicesAndPaymentsSync> ${shipmentId} - detailed shipment:`, {
    shipment: JSON.stringify(shipment),
  });

  if (!shipment.invoices?.length) {
    logger.info(`<runInvoicesAndPaymentsSync> ${shipmentId} - not found any shipment invoices`);
    await syncTaiDeletedPaymentsWithFR({
      transactions,
      invoicePayments: [],
      shipmentId: shipment.shipmentId,
    });

    logger.info(`<runInvoicesAndPaymentsSync> ${shipmentId} - finished without invoices`, {
      shipmentId,
      ignoreShipmentUpdate,
      syncRunId: syncContext.syncRunId || 'not_provided',
      source: syncContext.source || 'unknown',
      durationMs: Date.now() - startedAt,
    });
    return;
  }

  const [taiInvoices, invoicePayments] = await Promise.all([
    getTaiShipmentInvoices(shipment.shipmentId),
    getTaiInvoicePayments(shipment.shipmentId),
  ]);

  await syncInvoices({
    taiInvoices,
    frInvoicesIds,
    shipmentId: shipment.shipmentId,
    companyId,
    syncContext,
  });

  const invoicesTotalAmount = taiInvoices.reduce((acc: number, invoice: TaiInvoice) => {
    return roundToTwoDigitsAfterComma(acc + invoice.totalAmount);
  }, 0);

  if (shipment.totalSell !== invoicesTotalAmount && !ignoreShipmentUpdate) {
    logger.info(
      `<runInvoicesAndPaymentsSync> ${shipmentId} - total amount is not equal to tai invoices`,
      {
        shipmentTotalSell: shipment.totalSell,
        invoicesTotalAmount,
      },
    );
    await updateInternalShipment(shipmentId);

    logger.info(`<runInvoicesAndPaymentsSync> ${shipmentId} - finished by updateInternalShipment`, {
      shipmentId,
      ignoreShipmentUpdate,
      syncRunId: syncContext.syncRunId || 'not_provided',
      source: syncContext.source || 'unknown',
      durationMs: Date.now() - startedAt,
    });
    return;
  }

  await syncTaiPaymentWhichNotExistInFR(
    invoicePayments,
    transactions,
    shipment.shipmentId,
    companyId,
  );

  await syncTaiDeletedPaymentsWithFR({
    transactions,
    invoicePayments,
    shipmentId: shipment.shipmentId,
  });

  await Promise.all([
    syncTransactionsWithTaiInvoices(shipmentId, syncContext),
    syncShipmentPaymentLineItems({
      shipmentId: shipment.shipmentId,
      companyId: parseInt(companyId),
    }),
  ]);

  logger.info(`<runInvoicesAndPaymentsSync> ${shipmentId} - finished`, {
    shipmentId,
    ignoreShipmentUpdate,
    syncRunId: syncContext.syncRunId || 'not_provided',
    source: syncContext.source || 'unknown',
    durationMs: Date.now() - startedAt,
  });
};

const syncInvoices = async ({
  taiInvoices,
  frInvoicesIds,
  shipmentId,
  companyId,
  syncContext,
}: {
  taiInvoices: TaiInvoice[];
  frInvoicesIds: { invoiceId: number }[];
  shipmentId: number;
  companyId: string;
  syncContext: TaiSyncLogContext;
}): Promise<void> => {
  try {
    await Promise.all(
      taiInvoices.map((invoice: TaiInvoice) => updateInvoiceData(invoice.invoiceId)),
    );
  } catch (error: any) {
    logger.error(`<runInvoicesAndPaymentsSync> ${shipmentId} error`, error);
  }

  const invoicesToDelete = frInvoicesIds.filter((frInvoice: { invoiceId: number }) => {
    return !taiInvoices.find(
      (taiInvoices: TaiInvoice) => taiInvoices.invoiceId === frInvoice.invoiceId,
    );
  });
  const invoicesToAdd = taiInvoices.filter((taiInvoice: TaiInvoice) => {
    return !frInvoicesIds.find(
      (frInvoice: { invoiceId: number }) => taiInvoice.invoiceId === frInvoice.invoiceId,
    );
  });

  if (!invoicesToDelete.length) {
    return;
  }

  await Promise.all(
    invoicesToDelete.map((invoice: { invoiceId: number }) =>
      db.delete(invoices).where(eq(invoices.invoiceId, invoice.invoiceId)),
    ),
  );

  deleteAllShipmentPriceLineItems(shipmentId);

  const { sendWarningEmail } = sendEmailHelpers();

  const description = `
  System identified a deleted invoice during invoice data synchronization.
  <br>
  Company id: ${companyId},
  <br>
  Freight rate invoice body: 
  <br>
  <code>${JSON.stringify(invoicesToDelete)}</code>`;

  const emailsToSent = process.env.NEXT_PRIVATE_DEV_TEAM_EMAILS || '';

  await sendWarningEmail(description, emailsToSent);

  logger.warn(
    `<runInvoicesAndPaymentsSync> ${shipmentId} - deleted invoice during invoice data synchronization`,
    {
      description,
    },
  );

  await Promise.all(
    invoicesToAdd.map((invoice) =>
      initInvoiceCreationLogic(invoice, {
        syncRunId: syncContext.syncRunId,
        source: `${syncContext.source || 'unknown'}:syncInvoices:addInvoice`,
      }),
    ),
  );
  await syncTransactionsWithTaiInvoices(shipmentId, {
    syncRunId: syncContext.syncRunId,
    source: `${syncContext.source || 'unknown'}:syncInvoices`,
  });
};

/**
 * Synchronize TAI deleted payments with FR.
 * @param {ShipmentTransaction[]} transactions - The transactions in FR.
 * @param {TaiInvoicePaymentResponse[]} invoicePayments - The invoice payments from TAI.
 * @param {number} shipmentId - The shipment ID.
 * @returns {Promise<void>}
 * */
const syncTaiDeletedPaymentsWithFR = async ({
  transactions,
  invoicePayments,
  shipmentId,
}: {
  transactions: ShipmentTransaction[];
  invoicePayments: TaiInvoicePaymentResponse[];
  shipmentId: number;
}) => {
  const frPaymentsFromTai = transactions.filter(
    (transaction: ShipmentTransaction) => transaction.isPaymentFromTai,
  );

  if (frPaymentsFromTai.length) {
    await Promise.all(
      frPaymentsFromTai.map(async (transaction: ShipmentTransaction) => {
        const taiPayment = invoicePayments.find((payment: TaiInvoicePaymentResponse) => {
          const invoicePaymentLineItemId = payment.lineItems.find(
            (lineItem) => lineItem.shipmentId === shipmentId,
          )?.invoicePaymentLineItemId;

          if (!invoicePaymentLineItemId) {
            return false;
          }

          return transaction.taiInvoicePaymentLineItemId === invoicePaymentLineItemId;
        });

        if (taiPayment) {
          return;
        }
        logger.info(
          `<runInvoicesAndPaymentsSync> delete transaction: ${transaction.transactionId}`,
          {
            transaction,
          },
        );
        await deleteFRTransaction(transaction.id);

        if (transaction.extraChargeId) {
          // make extra charge status as pending to show user that it requires payment
          await enableExtraChargeById(transaction.taiInvoicePaymentLineItemId);

          return;
        }

        const extraChargesBody = {
          shipmentId,
          companyId: transaction.companyId,
          additionalCharge: transaction.totalAmount,
          status: ShipmentPaymentStatuses.PENDING,
          type: ShipmentExtraChargeTypes.AFTER_INVOICE,
          createdFromBackOfficeShipmentCreation: false,
          createdBeforeMainPayment: false,
        };

        const shipmentExtraCharges = await getExtraChargesByShipmentId(shipmentId);

        const deletedTransactionExtraCharge = shipmentExtraCharges.find(
          (charge) =>
            charge.additionalCharge === transaction.totalAmount &&
            charge.status === ExtraChargeStatus.Paid,
        );

        if (deletedTransactionExtraCharge) {
          await updateExtraChargeStatus(
            deletedTransactionExtraCharge.id,
            ExtraChargeStatus.Pending,
          );
          return;
        }

        await createExtraCharge(extraChargesBody);
      }),
    );
  }

  const frPayments = transactions.filter(
    (transaction: ShipmentTransaction) => !transaction.isPaymentFromTai,
  );

  if (!frPayments.length) {
    logger.info(`<syncTaiDeletedPaymentsWithFR> ${shipmentId} - no payments to sync`);
    return;
  }

  await Promise.all(
    frPayments.map(async (transaction: ShipmentTransaction) => {
      const taiPayment = invoicePayments.find((payment: TaiInvoicePaymentResponse) => {
        const invoicePaymentLineItemId = payment.lineItems.find(
          (lineItem) => lineItem.shipmentId === shipmentId,
        )?.invoicePaymentLineItemId;

        if (!invoicePaymentLineItemId) {
          return false;
        }

        return transaction.taiInvoicePaymentLineItemId === invoicePaymentLineItemId;
      });
      if (taiPayment) {
        return;
      }
      logger.info(
        `<runInvoicesAndPaymentsSync> unassign transaction: ${transaction.transactionId}`,
        {
          transaction: JSON.stringify(transaction),
        },
      );
      await unassignTransactionFromInvoiceById(transaction.id);
    }),
  );
};

/**
 * Synchronize TAI payments that do not exist in FR.
 * @param { TaiInvoicePaymentResponse[]} invoicePayments - The invoice payments from TAI.
 * @param {ShipmentTransaction[]} transactions - The transactions in FR.
 * @param {number} shipmentId - The shipment ID.
 * @param {string} companyId - The company ID.
 * @returns {Promise<void>}
 */
export const syncTaiPaymentWhichNotExistInFR = async (
  invoicePayments: TaiInvoicePaymentResponse[],
  transactions: ShipmentTransaction[],
  shipmentId: number,
  companyId: string,
) => {
  const activeExtraCharges = await getActiveExtraChargesByShipmentId(shipmentId);

  logger.info('Sync Tai payment which not exist in FR', {
    invoicePayments: JSON.stringify(invoicePayments),
    transactions: JSON.stringify(transactions),
    shipmentId,
    companyId,
    activeExtraCharges: JSON.stringify(activeExtraCharges),
  });

  const paymentsToCreate = invoicePayments.filter((payment) => {
    const transaction = transactions.find((transaction: ShipmentTransaction) => {
      const compareTransactionsResult = compareTaiAndFRTransactionsByTransactionId(
        payment.checkRef,
        transaction.transactionId,
      );

      return compareTransactionsResult || transaction.invoicePaymentId === payment.invoicePaymentId;
    });
    if (transaction) {
      // transaction paid
      return false;
    }
    return true;
  });
  logger.info('Payments to create (syncTaiPaymentWhichNotExistInFR)', { paymentsToCreate });

  const sumOfAllPaymentsToCreate = paymentsToCreate.reduce(
    (acc: number, payment: TaiInvoicePaymentResponse) => {
      const total = payment.lineItems.reduce((acc: number, item: TaiInvoicePaymentLineItem) => {
        if (item.shipmentId !== shipmentId) {
          return acc;
        }
        return acc + item.amountApplied;
      }, 0);
      return roundToTwoDigitsAfterComma(acc + total);
    },
    0,
  );
  logger.info('Sum of all payments to create (syncTaiPaymentWhichNotExistInFR) ', {
    sumOfAllPaymentsToCreate,
  });
  const sumOfAllActiveExtraCharges = activeExtraCharges.reduce(
    (acc: number, charge: ExtraCharge) => {
      return roundToTwoDigitsAfterComma(acc + charge.additionalCharge);
    },
    0,
  );

  logger.info('Sum of all active extra charges (syncTaiPaymentWhichNotExistInFR)', {
    sumOfAllActiveExtraCharges,
  });

  if (!sumOfAllActiveExtraCharges) {
    return;
  }
  if (sumOfAllPaymentsToCreate === 0) {
    return;
  }

  if (sumOfAllPaymentsToCreate === sumOfAllActiveExtraCharges) {
    await Promise.all([
      createFRTransactions(paymentsToCreate, shipmentId, companyId),
      makeExtraChargesPaidByShipmentId(shipmentId),
      updateShipmentPaymentStatusByShipmentId({
        shipmentId,
        paymentStatus: shipmentPaymentStatuses.paid,
      }),
    ]);
    return;
  }
  if (sumOfAllActiveExtraCharges > sumOfAllPaymentsToCreate) {
    await createFRTransactions(paymentsToCreate, shipmentId, companyId);
    await paymentsToCreate.reduce((accumulatorPromise, nextItem) => {
      return accumulatorPromise.then(() => {
        const lineItem = nextItem.lineItems.find((lineItem) => lineItem.shipmentId === shipmentId);
        const invoiceId = lineItem.invoiceId;
        const extraChargesToMakePaid = activeExtraCharges.filter(
          (charge: ExtraCharge) => charge.invoiceId === invoiceId,
        );
        if (extraChargesToMakePaid.length) {
          return makeExtraChargesPaidByInvoiceId(invoiceId);
        }
        return;
      });
    }, Promise.resolve());

    return;
  }
  if (sumOfAllActiveExtraCharges < sumOfAllPaymentsToCreate) {
    logger.warn('Extra charges sum is less than payments sum.', {
      sumOfAllActiveExtraCharges,
      sumOfAllPaymentsToCreate,
    });
    return;
  }
};

/**
 * Create FR transactions for the given payments.
 * @param {Array<any>} paymentsToCreate - The payments to create.
 * @param {number} shipmentId - The shipment ID.
 * @param {string} companyId - The company ID.
 * @returns {Promise<void>}
 */
const createFRTransactions = async (
  paymentsToCreate: TaiInvoicePaymentResponse[],
  shipmentId: number,
  companyId: string,
) => {
  const transactions = paymentsToCreate.map((payment) => {
    const shipmentInvoicePaymentLineItemId = payment.lineItems.find((lineItem) => {
      return lineItem.shipmentId === shipmentId;
    })?.invoicePaymentLineItemId;

    return {
      companyId: companyId,
      shipmentId: shipmentId,
      transactionId: payment?.checkRef || 'N/A',
      totalAmount: payment.lineItems.reduce((acc: number, item: TaiInvoicePaymentLineItem) => {
        if (item.shipmentId !== shipmentId) {
          return acc;
        }
        return roundToTwoDigitsAfterComma(acc + item.amountApplied);
      }, 0),
      status: 'paid',
      method: payment.paymentType,
      isPaymentFromTai: true,
      transactionDate: new Date(payment.checkDate).toISOString(),
      invoicePaymentId: payment.invoicePaymentId,
      taiInvoicePaymentLineItemId: shipmentInvoicePaymentLineItemId,
    };
  });
  await db.insert(shipmentTransactions).values(transactions);
};

/**
 * Delete all shipment price line items for a given shipment ID.
 * @param {number} shipmentId - The shipment ID.
 * @returns {Promise<void>}
 */
export const deleteAllShipmentPriceLineItems = async (shipmentId: number): Promise<void> => {
  const lineItems = await db
    .select()
    .from(shipmentsPriceLineItems)
    .where(eq(shipmentsPriceLineItems.shipmentId, shipmentId));

  if (!lineItems.length) {
    return;
  }

  await Promise.all([
    db.delete(shipmentsPriceLineItems).where(eq(shipmentsPriceLineItems.shipmentId, shipmentId)),
    db.update(shipments).set({ priceLineHaul: null }).where(eq(shipments.shipmentId, shipmentId)),
  ]);
};

/**
 * Get the actual status of a shipment.
 * @param {any} shipment - The shipment object.
 * @returns {string} - The actual status of the shipment.
 */
export const getActualShipmentStatus = (shipment: Shipment | ShipmentDetailedResponse): string => {
  if (shipment.status === shipmentStatuses.pendingCancellation) {
    return shipmentStatuses.pendingCancellation;
  }
  if (shipmentStatusesToChange.includes(shipment.taiStatus)) {
    return shipmentStatuses.committed;
  }

  return shipment.taiStatus;
};

/**
 * Create a shipment through a webhook.
 * @param {TaiShipmentResponse} shipmentDetails - The shipment details from TAI.
 * @returns {Promise<void>}
 */
export async function createShipmentThroughWebhook(shipmentDetails: TaiShipmentResponse) {
  return await axios.post(
    `${process.env.NEXT_PUBLIC_API_ENDPOINT_URL}/api/v2/post/createCustomerShipmentWebhook`,
    { ...shipmentDetails },
    { headers: { authorization: process.env.NEXT_PRIVATE_TAI_ADMIN_WEBHOOKS_API_KEY } },
  );
}

/**
 * Get a list of shipments with their stops.
 * @param {Array<any>} shipmentList - The list of shipments.
 * @returns {Array<any>} - The list of shipments with their stops.
 */
export const getShipmentsListWithStops = (shipmentList: Array<any>): Array<any> => {
  return shipmentList.map((shipment) => {
    const firstPickup = shipment.shipmentStops.find((stop) => stop.stopType === FIRST_PICKUP);
    const lastDrop = shipment.shipmentStops.find((stop) => stop.stopType === LAST_DROP);
    return {
      ...shipment,
      firstPickup,
      lastDrop,
    };
  });
};

/**
 * Get a list of shipments with their stops and correct payment statuses.
 * @param {Array<any>} shipmentList - The list of shipments.
 * @returns {Array<any>} - The list of shipments with their stops and correct payment statuses.
 */
export const getShipmentsListWithCorrectPaymentStatuses = (
  shipmentList: Array<any>,
): Array<any> => {
  return shipmentList.map((shipment) => {
    if (shipment.paymentStatus) {
      return shipment;
    }

    return {
      ...shipment,
      status:
        shipment.status === shipmentStatuses.pendingCancellation
          ? shipmentStatuses.pendingCancellation
          : shipment.taiStatus
          ? shipment.taiStatus
          : shipment.status,

      paymentStatus: shipment.paymentStatus
        ? shipment.paymentStatus
        : getShipmentPaymentStatusFromTransactions(shipment),
    };
  });
};

interface DetailedShipmentForInvoiceSync extends Shipment {
  transactions: ShipmentTransaction[];
  invoices: {
    invoiceId: number;
  }[];
}
/**
 * Get detailed shipment information for invoice synchronization.
 * @param {number} shipmentId - The ID of the shipment.
 * @returns {Promise<any>} - The detailed shipment information.
 */
export const getDetailedShipmentForInvoiceSync = async (
  shipmentId: number,
): Promise<DetailedShipmentForInvoiceSync | undefined> => {
  try {
    return await db.query.shipments.findFirst({
      with: {
        transactions: true,
        invoices: {
          columns: {
            invoiceId: true,
          },
        },
      },
      where: eq(shipments.shipmentId, shipmentId),
    });
  } catch (error) {
    logger.error(`<getDetailedShipmentForInvoiceSync> ${shipmentId} error`, error);
  }
};

/**
 * Get the count of shipments for a specific company.
 * @param {string} companyId - The ID of the company.
 * @returns {Promise<number>} - The count of shipments.
 */
export const getShipmentsCountByCompanyId = async (companyId: string): Promise<number> => {
  const total = await db
    .select({ count: sql<number>`count(*)` })
    .from(shipments)
    .where(eq(shipments.companyId, companyId));

  return total[0].count;
};

/**
 * Update the HubSpot deal ID for a shipment.
 * @param {number} shipmentId - The ID of the shipment.
 * @param {string} hubspotDealId - The HubSpot deal ID.
 * @returns {Promise<void>}
 */
export const updateShipmentHubspotDealId = async (shipmentId: number, hubspotDealId: string) => {
  return await db
    .update(shipments)
    .set({ hubspotDealId })
    .where(eq(shipments.shipmentId, shipmentId));
};

/**
 * Get a shipment by its ID.
 * @param {number} shipmentId - The ID of the shipment.
 * @returns {Promise<Shipment | undefined>} - The shipment object or undefined if not found.
 */
export const getShipmentByShipmentId = async (
  shipmentId: number,
): Promise<Shipment | undefined> => {
  try {
    return await db.query.shipments.findFirst({
      where: eq(shipments.shipmentId, shipmentId),
    });
  } catch (error: any) {
    logger.error(`<getShipmentByShipmentId> shipment ID ${shipmentId} error`, error);
  }
};

/**
 * Process Stripe refunds for a shipment.
 * @param {number} shipmentId - The ID of the shipment.
 * @returns {Promise<void>}
 */
export const makeStripeRefunds = async (shipmentId: number) => {
  logger.info(`<makeStripeRefunds> shipmentId: ${shipmentId}`);
  const shipmentProcessingTransactions = await db
    .select()
    .from(shipmentTransactions)
    .where(
      and(
        eq(shipmentTransactions.shipmentId, shipmentId),
        or(eq(shipmentTransactions.totalRefunded, 0), isNull(shipmentTransactions.totalRefunded)),
        isNotNull(shipmentTransactions.stripeCustomerId),
        eq(shipmentTransactions.status, StripePaymentIntentStatuses.PROCESSING),
      ),
    );

  const shipmentPaidTransactions = await db
    .select()
    .from(shipmentTransactions)
    .where(
      and(
        eq(shipmentTransactions.shipmentId, shipmentId),
        or(eq(shipmentTransactions.totalRefunded, 0), isNull(shipmentTransactions.totalRefunded)),
        isNotNull(shipmentTransactions.stripeCustomerId),
        ne(shipmentTransactions.status, StripePaymentIntentStatuses.PROCESSING),
        or(
          ne(shipmentTransactions.isPaymentFromTai, true),
          isNull(shipmentTransactions.isPaymentFromTai),
        ),
      ),
    );

  if (shipmentProcessingTransactions.length) {
    await Promise.all(
      shipmentProcessingTransactions.map(async (transaction) => {
        const charge = await getStripeChargeInfo(transaction.transactionId);
        logger.info(`<makeStripeRefunds> processing charge to cancel: ${JSON.stringify(charge)}`);

        if (!charge.payment_intent) {
          return;
        }

        cancelStripePaymentIntent(charge.payment_intent as string);
      }),
    );
  }
  if (shipmentPaidTransactions.length) {
    await Promise.all(
      shipmentPaidTransactions.map(async (transaction) => {
        logger.info(
          `<makeStripeRefunds> paid transaction to refund: ${JSON.stringify(transaction)}`,
        );
        createStripeRefund(transaction.transactionId as string);
      }),
    );
  }
};

/**
 * Get the paid amount of a shipment from its transactions.
 * @param {ShipmentTransaction[]} transactions - The transactions of the shipment.
 * @returns {number} - The paid amount of the shipment.
 */
export const getShipmentPaidAmountFromTransactions = (
  transactions: ShipmentTransaction[],
): number => {
  return roundToTwoDigitsAfterComma(
    transactions.reduce((accumulator, item) => {
      if (item.totalRefunded && item.totalRefunded === item.totalAmount) {
        return accumulator;
      }
      if (item.totalRefunded && !item.totalAmount) {
        return accumulator - item.totalRefunded;
      }
      return accumulator + item.totalAmount;
    }, 0),
  );
};

/**
 * Update the payment status of a shipment by shipmentId field.
 * @param {number} shipmentId - The ID of the shipment.
 * @param {string} paymentStatus - The payment status to set.
 * @returns {Promise<void>}
 **/
export const updateShipmentPaymentStatusByShipmentId = async ({
  shipmentId,
  paymentStatus,
}: {
  shipmentId: number;
  paymentStatus: string;
}): Promise<void> => {
  try {
    await db.update(shipments).set({ paymentStatus }).where(eq(shipments.shipmentId, shipmentId));
  } catch (error: any) {
    logger.error(
      `<updateShipmentPaymentStatusByShipmentId> shipment ID ${shipmentId}, paymentStatus - ${paymentStatus} error`,
      error,
    );
  }
};

/**
 * Compare TAI and FR transactions by transaction ID.
 * @param {string} taiTransactionId - The transaction ID from TAI.
 * @param {string} frOriginalTransactionId - The original transaction ID from FR.
 * @returns {boolean} - True if the transaction IDs match, false otherwise.
 */
export function compareTaiAndFRTransactionsByTransactionId(
  taiTransactionId: string,
  frOriginalTransactionId: string,
): boolean {
  const newFrTransactionId = cleanAndLimitTransactionId(frOriginalTransactionId);
  const oldCleanedTransactionId = frOriginalTransactionId.slice(0, 18);
  return (
    newFrTransactionId === taiTransactionId ||
    oldCleanedTransactionId === taiTransactionId ||
    taiTransactionId === frOriginalTransactionId
  );
}
/**
 *  @description This function updates the shipment mileage in the database.
 *  @param {number} shipmentId - The ID of the shipment.
 *  @param {number} mileage - The mileage to be associated with the shipment.
 *  @returns {Promise<void>} - A promise that resolves when the operation is complete.
 * @returns
 */
export const updateShipmentMileage = async ({
  shipmentId,
  mileage,
}: {
  shipmentId: number;
  mileage: number;
}) => {
  try {
    await db.update(shipments).set({ mileage }).where(eq(shipments.shipmentId, shipmentId));
  } catch (error) {
    logger.error(`<updateShipmentStops> ${shipmentId}; stops - ${mileage}`, error);
  }
};

/**
 * Create an internal shipment in the database.
 * @param {object} params - The parameters for creating the shipment.
 * @param {ShipmentInsert} params.body - The shipment data to insert.
 * @returns {Promise<void>} - A promise that resolves when the operation is complete.
 */
export const createInternalShipment = async (body: ShipmentInsert): Promise<number | undefined> => {
  try {
    const { insertId } = await db.insert(shipments).values({
      ...body,
    });
    return parseInt(insertId);
  } catch (error) {
    logger.error(`<createInternalShipment> ${JSON.stringify(body)} error`, error);
  }
};

/**
 * Get the count of previous shipments for a specific company.
 * @param {string} companyId - The ID of the company.
 * @returns {Promise<number>} - The count of previous shipments.
 */
export async function getCompanyPreviousShipmentsCount(companyId: string): Promise<number> {
  try {
    const result = await db
      .select({ count: sql<string>`count(*)` })
      .from(shipments)
      .where(eq(shipments.companyId, companyId));

    if (!result.length) {
      return 0;
    }

    return parseInt(result[0]?.count);
  } catch (error) {
    logger.error(`<getCompanyPreviousShipmentsCount> company ID ${companyId} error`, error);
    return 0;
  }
}

/**
 * Update the mileage of a shipment by shipmentId field.
 * @param {number} shipmentId - The ID of the shipment.
 * @param {number} mileage - The mileage to set.
 * @returns {Promise<void>}
 **/
export async function updateMileageByShipmentId({
  shipmentId,
  mileage,
}: {
  shipmentId: number;
  mileage: number;
}) {
  try {
    await db
      .update(shipments)
      .set({ mileage: mileage })
      .where(eq(shipments.shipmentId, shipmentId));
  } catch (error) {
    logger.error(`<updateMileageByShipmentId> shipment ID ${shipmentId} error`, error);
  }
}

/**
 * Get all shipment details by shipment ID.
 * @param {number} shipmentId - The ID of the shipment.
 * @returns {Promise<ShipmentDetailedResponse | undefined>} - The shipment details with itemCatalog and shipmentStops and extraCharges and transactions or undefined if not found.
 *
 */
export const getAllShipmentDetailsByShipmentId = async (
  shipmentId: number,
): Promise<ShipmentDetailedResponse | undefined> => {
  try {
    return await db.query.shipments.findFirst({
      with: {
        itemCatalog: true,
        transactions: true,
        shipmentsDocuments: {
          columns: {
            attachmentType: true,
            attachmentUrl: true,
            createdAt: true,
          },
        },
        shipmentStops: true,
        extraCharges: {
          columns: {
            id: true,
            additionalCharge: true,
            status: true,
            type: true,
            createdFromBackOfficeShipmentCreation: true,
          },
        },
      },
      where: eq(shipments.shipmentId, Number(shipmentId)),
    });
  } catch (error) {
    logger.error(`<getAllShipmentDetailsByShipmentId> shipment ID ${shipmentId} error`, error);
  }
};

/**
 * Get a shipment with extra charges, transactions, and price line items by shipment ID.
 * @param {number} shipmentId - The ID of the shipment.
 * @returns The shipment with extra charges, transactions, and line items or undefined if not found.
 */
export const getShipmentWithExtraChargesAndTransactionsAndLineItemsByShipmentId = async (
  shipmentId: number,
): Promise<
  | (Shipment & {
      extraCharges: ExtraCharge[];
      transactions: ShipmentTransaction[];
      priceLineItems: ShipmentPriceLineItem[];
    })
  | undefined
> => {
  try {
    return await db.query.shipments.findFirst({
      with: {
        extraCharges: true,
        transactions: true,
        priceLineItems: true,
      },
      where: eq(shipments.shipmentId, Number(shipmentId)),
    });
  } catch (error) {
    logger.error(
      `<getShipmentWithExtraChargesAndTransactionsAndLineItemsByShipmentId> shipment ID ${shipmentId} error`,
      error,
    );
  }
};

/**
 * Get a list of shipments by company ID.
 * @param {string} companyId - The ID of the company.
 * @returns {Promise<ShipmentList[]>} - The list of shipments with itemCatalog and shipmentStops.
 */
export const getShipmentsListByCompanyId = async (companyId: string): Promise<ShipmentList[]> => {
  try {
    return await db.query.shipments.findMany({
      with: {
        itemCatalog: {
          columns: {
            packaging: true,
            quantity: true,
            weight: true,
          },
        },
        shipmentStops: {
          columns: {
            city: true,
            state: true,
            zipCode: true,
            stopType: true,
          },
        },
      },
      where: eq(shipments.companyId, companyId),
    });
  } catch (error) {
    logger.error(`<getShipmentsListByCompanyId> company ID ${companyId} error`, error);
  }
};

/**
 * Create an extra charge when a shipment is created.
 * @param {string} shipmentTotalAmount - The shipment total amount.
 * @param {number} shipmentId - The ID of the shipment.
 * @param {string} customerId - The ID of the customer.
 * @param {string} staffId - The ID of the staff member.
 * @param {string} auth0UserId - The Auth0 user ID.
 * @returns {Promise<void>}
 */
export const createExtraChargeOnShipmentCreation = async ({
  shipmentTotalAmount,
  shipmentId,
  customerId,
  staffId,
  auth0UserId,
}: {
  shipmentTotalAmount: number;
  shipmentId: number;
  customerId: string;
  staffId: string;
  auth0UserId: string;
}): Promise<void> => {
  const extraChargesBody = {
    shipmentId,
    companyId: customerId,
    staffId,
    auth0UserId,
    additionalCharge: shipmentTotalAmount,
    status: ShipmentPaymentStatuses.PENDING,
    type: ShipmentExtraChargeTypes.BEFORE_INVOICE,
    createdFromBackOfficeShipmentCreation: false,
    createdBeforeMainPayment: true,
  };

  const insertId = await createExtraCharge(extraChargesBody);
};
