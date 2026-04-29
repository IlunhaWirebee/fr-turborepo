import { taiApiHelpers } from './taiApiHelpers';
import { invoices, ShipmentTransaction, shipmentTransactions } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { TaiInvoice, TaiInvoicePaymentResponse } from '@/@types/Shipments';
import { db } from '@/server/db';
import { cleanAndLimitTransactionId, roundToTwoDigitsAfterComma } from './helpers';
import { logger } from './services/logsApiProvider';
import { DWOLLA_PROCESSED_STATUS } from '@/constants/dwolla';
import { StripePaymentTypes } from '@/@types/Payments';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import {
  getAllShipmentTransactionsNotAddedToInvoiceByShipmentId,
  getRefundedTransactionByTransactionId,
} from '@/lib/api-helpers/shipmentTransactions';
import { updateShipmentPaymentStatusByShipmentId } from '@/lib/api-helpers/shipments';
import { getActiveExtraChargesByShipmentId } from '@/lib/api-helpers/extraCharges';

export type TaiSyncLogContext = {
  syncRunId?: string;
  source?: string;
};

const getSyncLogMeta = (context?: TaiSyncLogContext) => {
  return {
    syncRunId: context?.syncRunId || 'not_provided',
    source: context?.source || 'unknown',
  };
};

/**
 * Initializes transactions in a TAI invoice by processing a list of shipment transactions.
 *
 * @param {ShipmentTransaction[]} transactions - The list of shipment transactions to be processed.
 * @param {TaiInvoice} invoiceBody - The TAI invoice details.
 *
 * @returns {Promise<void>} A promise that resolves when the transactions have been processed.
 *
 * @throws {Error} Throws an error if any of the database operations fail.
 *
 * @example
 * ```typescript
 * const transactions: ShipmentTransaction[] = [...];
 * const invoiceBody: TaiInvoice = {...};
 * await initTransactionsInTaiInvoice(transactions, invoiceBody);
 * ```
 * @async
 */
export async function initTransactionsInTaiInvoice(
  transactions: ShipmentTransaction[],
  invoiceBody: TaiInvoice,
  syncContext: TaiSyncLogContext = {},
) {
  const { insertTaiInvoicePayment, getTaiInvoiceByInvoiceId, getTaiInvoicePayments } =
    taiApiHelpers();
  const startedAt = Date.now();
  const logMeta = getSyncLogMeta(syncContext);

  let maxAppliedAmount = invoiceBody.totalAmount;

  logger.info(`<initTransactionsInTaiInvoice> - start, shipment id = ${invoiceBody.shipmentId}`, {
    ...logMeta,
    invoiceId: invoiceBody.invoiceId,
    maxAppliedAmount,
    transactionsCount: transactions.length,
  });

  const getAmountToInsert = (
    availableAmount: number,
    invoiceAmount: number,
    totalAmountApplied: number,
  ) => {
    const invoiceAvailableAmount = roundToTwoDigitsAfterComma(invoiceAmount - totalAmountApplied);
    if (availableAmount >= invoiceAvailableAmount) {
      return invoiceAvailableAmount;
    }

    return availableAmount;
  };

  await transactions.reduce(async (accPromise, transaction) => {
    return accPromise.then(async () => {
      if (!maxAppliedAmount) {
        return;
      }
      const currentTransactionResponse = await db
        .select()
        .from(shipmentTransactions)
        .where(eq(shipmentTransactions.id, transaction.id));

      const invoice: TaiInvoice = await getTaiInvoiceByInvoiceId(invoiceBody.invoiceId);

      if (invoice.totalAmount === invoice.totalAmountApplied) {
        return;
      }

      const currentTransaction = currentTransactionResponse[0];

      if (currentTransaction.isAddedToTaiInvoice || currentTransaction.isPaymentFromTai) {
        return;
      }

      // handle dwolla transactions with not processed status
      if (
        currentTransaction.dwollaFoundingSourceId &&
        currentTransaction.status !== DWOLLA_PROCESSED_STATUS
      ) {
        return;
      }

      // handle pending/refunded/failed transactions
      if (
        currentTransaction.status === StripeTransactionStatuses.Pending ||
        currentTransaction.totalRefunded ||
        currentTransaction.status === StripeTransactionStatuses.Failed
      ) {
        logger.warn('<initTransactionsInTaiInvoice> - transaction is pending, refunded or failed');
        return;
      }

      const insertedAmount = currentTransaction.totalAmountAppliedToInvoice || 0;

      logger.info(
        `<initTransactionsInTaiInvoice> - insertedAmount, shipment id = ${invoiceBody.shipmentId}`,
        { insertedAmount },
      );

      const availableAmountToInsert = await getTransactionAvailableAmountToInsert({
        transaction,
        insertedAmount,
      });

      logger.info(
        `<initTransactionsInTaiInvoice> - availableAmountToInsert, shipment id = ${invoiceBody.shipmentId}`,
        { availableAmountToInsert },
      );

      if (availableAmountToInsert <= 0) {
        logger.warn(
          `<initTransactionsInTaiInvoice> - availableAmountToInsert <= 0 - (${availableAmountToInsert}), shipment id = ${invoiceBody.shipmentId}`,
        );
        return;
      }

      const amountToInsert = getAmountToInsert(
        availableAmountToInsert,
        invoice.totalAmount,
        invoice.totalAmountApplied,
      );

      logger.info(
        `<initTransactionsInTaiInvoice> - amountToInsert, shipment id = ${invoiceBody.shipmentId}`,
        { amountToInsert },
      );

      const paymentType = getTaiPaymentType(transaction.method);
      logger.info(
        `<initTransactionsInTaiInvoice> - paymentType, shipment id = ${invoiceBody.shipmentId}`,
        { ...logMeta, paymentType },
      );
      const transactionId = cleanAndLimitTransactionId(transaction.transactionId);
      logger.info(`<initTransactionsInTaiInvoice> - transaction ids prepared`, {
        ...logMeta,
        shipmentId: invoiceBody.shipmentId,
        invoiceId: invoice.invoiceId,
        transactionInternalId: transaction.id,
        rawTransactionId: transaction.transactionId,
        cleanedTransactionId: transactionId,
      });

      const paymentsBeforeInsert = await getTaiInvoicePayments(invoiceBody.shipmentId);
      const matchingLineItemsBeforeInsert = getMatchingLineItemsCount({
        invoicePayments: paymentsBeforeInsert,
        checkRef: transactionId,
        shipmentId: invoiceBody.shipmentId,
        invoiceId: invoice.invoiceId,
      });

      logger.info('<initTransactionsInTaiInvoice> - pre-insert tai payment check', {
        ...logMeta,
        shipmentId: invoiceBody.shipmentId,
        invoiceId: invoice.invoiceId,
        transactionInternalId: transaction.id,
        cleanedTransactionId: transactionId,
        matchingLineItemsBeforeInsert,
      });

      logger.info('<initTransactionsInTaiInvoice> - about to insert tai invoice payment', {
        ...logMeta,
        shipmentId: invoiceBody.shipmentId,
        invoiceId: invoice.invoiceId,
        transactionInternalId: transaction.id,
        cleanedTransactionId: transactionId,
        amountToInsert,
        paymentType,
      });

      try {
        await insertTaiInvoicePayment(
          invoice.payerOrganization.organizationId,
          invoice.invoiceId,
          amountToInsert,
          transaction.transactionDate,
          transactionId,
          paymentType,
        );
      } catch (error) {
        logger.error(
          `<initTransactionsInTaiInvoice> - error inserting TAI invoice payment for shipment ID: ${invoiceBody.shipmentId}, transaction ID: ${transaction.id}. Retrying to get taiInvoicePaymentLineItemId.`,
          {
            ...logMeta,
            shipmentId: invoiceBody.shipmentId,
            invoiceId: invoice.invoiceId,
            transactionInternalId: transaction.id,
            cleanedTransactionId: transactionId,
            error,
          },
        );
        // try to get taiInvoicePaymentLineItemId even if insert failed
        const invoicePaymentLineItemId = await getTaiInvoicePaymentLineItemId({
          shipmentId: invoiceBody.shipmentId,
          checkRef: transactionId,
        });
        if (!invoicePaymentLineItemId) {
          logger.error(
            `<initTransactionsInTaiInvoice> - error inserting TAI invoice payment for shipment ID: ${invoiceBody.shipmentId}, transaction ID: ${transaction.id}. Could not retrieve taiInvoicePaymentLineItemId.`,
            { error },
          );
          return;
        }
      }
      const taiInvoicePaymentLineItemId = await getTaiInvoicePaymentLineItemId({
        shipmentId: invoiceBody.shipmentId,
        checkRef: transactionId,
      });

      const paymentsAfterInsert = await getTaiInvoicePayments(invoiceBody.shipmentId);
      const matchingLineItemsAfterInsert = getMatchingLineItemsCount({
        invoicePayments: paymentsAfterInsert,
        checkRef: transactionId,
        shipmentId: invoiceBody.shipmentId,
        invoiceId: invoice.invoiceId,
      });

      logger.info('<initTransactionsInTaiInvoice> - post-insert tai payment check', {
        ...logMeta,
        shipmentId: invoiceBody.shipmentId,
        invoiceId: invoice.invoiceId,
        transactionInternalId: transaction.id,
        cleanedTransactionId: transactionId,
        matchingLineItemsAfterInsert,
        taiInvoicePaymentLineItemId,
      });

      if (!taiInvoicePaymentLineItemId) {
        logger.warn(
          `<initTransactionsInTaiInvoice> - taiInvoicePaymentLineItemId not found, shipment id = ${invoiceBody.shipmentId}`,
        );
      }
      const totalAmountApplied = roundToTwoDigitsAfterComma(insertedAmount + amountToInsert);
      const isTransactionFullyInserted = totalAmountApplied === currentTransaction.totalAmount;

      await db
        .update(shipmentTransactions)
        .set({
          isAddedToTaiInvoice: isTransactionFullyInserted,
          totalAmountAppliedToInvoice: totalAmountApplied,
          taiInvoicePaymentLineItemId,
        })
        .where(eq(shipmentTransactions.id, transaction.id));

      maxAppliedAmount = roundToTwoDigitsAfterComma(maxAppliedAmount - amountToInsert);

      logger.info(
        `<initTransactionsInTaiInvoice> - maxAppliedAmount, shipment id = ${invoiceBody.shipmentId}`,
        { maxAppliedAmount },
      );
    });
  }, Promise.resolve());
  const isInvoiceFullyPaid = maxAppliedAmount <= 0;
  await updateInvoiceData(invoiceBody.invoiceId, isInvoiceFullyPaid);

  logger.info(
    `<initTransactionsInTaiInvoice> - finished, shipment id = ${invoiceBody.shipmentId}`,
    {
      ...logMeta,
      invoiceId: invoiceBody.invoiceId,
      isInvoiceFullyPaid,
      finalMaxAppliedAmount: maxAppliedAmount,
      durationMs: Date.now() - startedAt,
    },
  );
}

const getMatchingLineItemsCount = ({
  invoicePayments,
  checkRef,
  shipmentId,
  invoiceId,
}: {
  invoicePayments: TaiInvoicePaymentResponse[];
  checkRef: string;
  shipmentId: number;
  invoiceId: number;
}) => {
  return invoicePayments.reduce((accumulator, payment) => {
    if (payment.checkRef !== checkRef) {
      return accumulator;
    }

    const matchingCount = payment.lineItems.filter((lineItem) => {
      return lineItem.shipmentId === shipmentId && lineItem.invoiceId === invoiceId;
    }).length;

    return accumulator + matchingCount;
  }, 0);
};

/**
 * Retrieves the invoice payment line item ID for a specific shipment and check reference.
 *
 * @param {Object} params - The parameters for retrieving the line item ID.
 * @param {number} params.shipmentId - The ID of the shipment.
 * @param {string} params.checkRef - The check reference to match.
 * @returns {Promise<number | null>} A promise that resolves to the line item ID if found, or null if not found.
 *
 * @throws {Error} If there is an issue retrieving the invoice payments.
 *
 * @example
 * ```typescript
 * const lineItemId = await getTaiInvoicePaymentLineItemId({ shipmentId: 123, checkRef: 'ABC123' });
 * if (lineItemId) {
 *   console.log('Line Item ID:', lineItemId);
 * } else {
 *   console.log('Line Item not found.');
 * }
 * ```
 * @async
 */
async function getTaiInvoicePaymentLineItemId({
  shipmentId,
  checkRef,
}: {
  shipmentId: number;
  checkRef: string;
}): Promise<number | null> {
  const { getTaiInvoicePayments } = taiApiHelpers();
  const invoicePayments = await getTaiInvoicePayments(shipmentId);
  const payment = invoicePayments.find((payment) => payment.checkRef === checkRef);
  if (!payment) {
    return null;
  }
  return payment?.lineItems.find((lineItem) => lineItem.shipmentId === shipmentId)
    ?.invoicePaymentLineItemId;
}

/**
 * Updates the invoice data in the database with the provided invoice ID.
 *
 * @param {string} invoiceId - The ID of the invoice to update.
 * @param {boolean} [isFullyPaid=false] - Indicates whether the invoice is fully paid. Defaults to false.
 * @returns {Promise<void>} A promise that resolves when the invoice data has been updated.
 *
 * @throws {Error} If there is an issue retrieving the invoice or updating the database.
 *
 * @example
 * ```typescript
 * await updateInvoiceData('12345', true);
 * ```
 * @async
 */
export async function updateInvoiceData(invoiceId, isFullyPaid = false) {
  const { getTaiInvoiceByInvoiceId } = taiApiHelpers();
  const invoice: TaiInvoice = await getTaiInvoiceByInvoiceId(invoiceId);

  const invoiceData = {
    totalAmount: invoice.totalAmount,
    totalAmountApplied: invoice.totalAmountApplied,
    invoiceDate: invoice.invoiceDate,
    paymentStatus: invoice.paymentStatus,
    fullyPaidDate: isFullyPaid ? new Date().toISOString() : null,
    fullTaiInvoice: invoice,
  };
  await db.update(invoices).set(invoiceData).where(eq(invoices.invoiceId, invoiceId));
}

export const getTaiPaymentType = (paymentMethod: string | null) => {
  if (paymentMethod === 'ACH' || paymentMethod === StripePaymentTypes.US_BANK_ACCOUNT) {
    return 'ACH';
  }
  return 'CreditCard';
};

/**
 * Initializes all shipment transactions in TAI invoices.
 *
 * @param {number} shipmentId - The shipment ID.
 * @returns {Promise<void>} A promise that resolves when the transaction is initialized.
 *
 * @example

 * await syncTransactionsWithTaiInvoices(123456);
 *
 *
 * @description
 * This function initializes a transaction in TAI invoices by performing the following steps:
 * 1. Logs the transaction details.
 * 2. Fetches active extra charges, shipment invoices, and shipment transactions not added to the invoice.
 * 3. Determines the shipment payment status based on the fetched data.
 * 4. Updates the shipment payment status in the database.
 * 5. Iterates over the shipment invoices and initializes transactions in TAI invoices if applicable.
 *
 * @eslint-disable-next-line no-console
 */
export const syncTransactionsWithTaiInvoices = async (
  shipmentId: number,
  syncContext: TaiSyncLogContext = {},
) => {
  const startedAt = Date.now();
  const logMeta = getSyncLogMeta(syncContext);

  try {
    logger.info(`<syncTransactionsWithTaiInvoices> - start for shipment ${shipmentId}`, {
      ...logMeta,
      shipmentId,
    });

    const { getTaiShipmentInvoices } = taiApiHelpers();
    const [activeExtraCharges, shipmentInvoices, shipmentTransactionsNotAddedToInvoice] =
      await Promise.all([
        getActiveExtraChargesByShipmentId(shipmentId),
        getTaiShipmentInvoices(shipmentId as number),
        getAllShipmentTransactionsNotAddedToInvoiceByShipmentId({
          shipmentId: shipmentId,
        }),
      ]);

    logger.info('<syncTransactionsWithTaiInvoices> - shipmentTransactionsNotAddedToInvoice:', {
      ...logMeta,
      shipmentId,
      transactionsCount: shipmentTransactionsNotAddedToInvoice.length,
      shipmentTransactionsNotAddedToInvoice,
    });

    const shipmentHavePendingTransaction = !!shipmentTransactionsNotAddedToInvoice.find(
      (transaction) => transaction?.status === StripeTransactionStatuses.Pending,
    );
    const shipmentPaymentStatus = !!activeExtraCharges.length
      ? shipmentPaymentStatuses.awaiting_payment
      : shipmentHavePendingTransaction
      ? shipmentPaymentStatuses.pending
      : shipmentPaymentStatuses.paid;

    logger.info(
      `<syncTransactionsWithTaiInvoices> - update shipmentPaymentStatus to - ${shipmentPaymentStatus}`,
      {
        ...logMeta,
        shipmentId,
      },
    );

    await updateShipmentPaymentStatusByShipmentId({
      shipmentId: shipmentId,
      paymentStatus: shipmentPaymentStatus,
    });

    logger.info('<syncTransactionsWithTaiInvoices> - shipmentInvoices loaded', {
      ...logMeta,
      shipmentId,
      shipmentInvoicesCount: shipmentInvoices.length,
      shipmentInvoices: JSON.stringify(shipmentInvoices),
    });

    await shipmentInvoices.reduce(async (accPromise, invoice) => {
      return accPromise.then(async () => {
        if (invoice.totalAmount === invoice.totalAmountApplied) {
          return;
        }
        logger.info('<syncTransactionsWithTaiInvoices> - invoice.totalAmount', {
          totalAmount: invoice.totalAmount,
          totalAmountApplied: invoice.totalAmountApplied,
        });

        await initTransactionsInTaiInvoice(
          shipmentTransactionsNotAddedToInvoice,
          invoice,
          syncContext,
        );
      });
    }, Promise.resolve());

    logger.info(`<syncTransactionsWithTaiInvoices> - finished for shipment ${shipmentId}`, {
      ...logMeta,
      shipmentId,
      durationMs: Date.now() - startedAt,
    });
  } catch (error) {
    logger.error(
      `<syncTransactionsWithTaiInvoices> - error syncing transactions with TAI invoices for shipment ID: ${shipmentId}`,
      {
        ...logMeta,
        shipmentId,
        error,
        durationMs: Date.now() - startedAt,
      },
    );
  }
};

/**
 * Calculates the available amount to insert for a transaction.
 * This function considers the transaction's status, refunded transactions, and the inserted amount.
 *
 * @param {Object} params - The parameters for calculating the available amount.
 * @param {ShipmentTransaction} params.transaction - The transaction object.
 * @param {number} params.insertedAmount - The amount that has already been inserted.
 * @returns {Promise<number>} A promise that resolves to the available amount to insert.
 **/
export const getTransactionAvailableAmountToInsert = async ({
  transaction,
  insertedAmount,
}: {
  transaction: ShipmentTransaction;
  insertedAmount: number;
}) => {
  if (!transaction) {
    return 0;
  }
  if (transaction.isAddedToTaiInvoice || transaction.isPaymentFromTai) {
    return 0;
  }
  if (!transaction.refundedTransactionInternalId) {
    return roundToTwoDigitsAfterComma(transaction.totalAmount - insertedAmount);
  }
  const currentRefundedTransaction = await getRefundedTransactionByTransactionId(
    transaction.transactionId,
  );
  if (!currentRefundedTransaction) {
    return roundToTwoDigitsAfterComma(transaction.totalAmount - insertedAmount);
  }
  const availableTransactionAmount = roundToTwoDigitsAfterComma(
    transaction.totalAmount - currentRefundedTransaction.totalRefunded,
  );
  if (!availableTransactionAmount) {
    return 0;
  }
  return roundToTwoDigitsAfterComma(availableTransactionAmount - insertedAmount);
};
