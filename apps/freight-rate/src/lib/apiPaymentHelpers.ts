import { taiApiHelpers } from './taiApiHelpers';
import {
  extraCharges,
  invoices,
  shipments,
  ShipmentTransaction,
  shipmentTransactions,
} from '@/server/db/schema';
import { and, eq, inArray, isNull, not, or } from 'drizzle-orm';
import { TaiInvoice } from '@/@types/Shipments';
import { db } from '@/server/db';
import { cleanAndLimitTransactionId, roundToTwoDigitsAfterComma } from './helpers';
import { logger } from './services/logsApiProvider';
import { DWOLLA_PROCESSED_STATUS, excludedStatuses } from '@/constants/dwolla';
import { StripePaymentTypes } from '@/@types/Payments';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';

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
) {
  const { insertTaiInvoicePayment, getTaiInvoiceByInvoiceId } = taiApiHelpers();

  let maxAppliedAmount = invoiceBody.totalAmount;

  logger.info(
    `<initTransactionsInTaiInvoice> - maxAppliedAmount, shipment id = ${invoiceBody.shipmentId}`,
    maxAppliedAmount,
  );

  const getAmountToInsert = (availableAmount, invoiceAmount, totalAmountApplied) => {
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

      const availableAmountToInsert = roundToTwoDigitsAfterComma(
        currentTransaction.totalAmount - insertedAmount,
      );

      logger.info(
        `<initTransactionsInTaiInvoice> - availableAmountToInsert, shipment id = ${invoiceBody.shipmentId}`,
        { availableAmountToInsert },
      );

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
        { paymentType },
      );
      const transactionId = cleanAndLimitTransactionId(transaction.transactionId);
      logger.info(`<initTransactionsInTaiInvoice> - clean transactionId = ${transactionId}`);

      await insertTaiInvoicePayment(
        invoice.payerOrganization.organizationId,
        invoice.invoiceId,
        amountToInsert,
        transaction.transactionDate,
        transactionId,
        paymentType,
      );
      const totalAmountApplied = roundToTwoDigitsAfterComma(insertedAmount + amountToInsert);
      const isTransactionFullyInserted = totalAmountApplied === currentTransaction.totalAmount;

      await db
        .update(shipmentTransactions)
        .set({
          isAddedToTaiInvoice: isTransactionFullyInserted,
          totalAmountAppliedToInvoice: totalAmountApplied,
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

const getTaiPaymentType = (paymentMethod: string | null) => {
  if (paymentMethod === 'ACH' || paymentMethod === StripePaymentTypes.US_BANK_ACCOUNT) {
    return 'ACH';
  }
  return 'CreditCard';
};

/**
 * Initializes a transaction in TAI invoices.
 *
 * @param {ShipmentTransaction} transaction - The shipment transaction to initialize.
 * @returns {Promise<void>} A promise that resolves when the transaction is initialized.
 *
 * @example
 * const transaction = {
 *   shipmentId: 123,
 *   status: 'Completed',
 *   totalRefunded: false,
 *   transactionId: 'txn_123',
 * };
 * await initTransactionInTaiInvoices(transaction);
 *
 * @throws {Error} If there is an issue with the database or API calls.
 *
 * @description
 * This function initializes a transaction in TAI invoices by performing the following steps:
 * 1. Logs the transaction details.
 * 2. Checks if the transaction status is pending or refunded and returns early if true.
 * 3. Fetches active extra charges, shipment invoices, and shipment transactions not added to the invoice.
 * 4. Determines the shipment payment status based on the fetched data.
 * 5. Updates the shipment payment status in the database.
 * 6. Iterates over the shipment invoices and initializes transactions in TAI invoices if applicable.
 *
 * @eslint-disable-next-line no-console
 */
export const initTransactionInTaiInvoices = async (transaction: ShipmentTransaction) => {
  const { shipmentId } = transaction;

  logger.info('<initTransactionInTaiInvoices> - transaction:', transaction);

  if (
    transaction.status === StripeTransactionStatuses.Pending ||
    transaction.totalRefunded ||
    transaction.status === StripeTransactionStatuses.Failed
  ) {
    logger.warn('<initTransactionInTaiInvoices> - transaction is pending, refunded or failed');
    return;
  }

  const { getTaiShipmentInvoices } = taiApiHelpers();
  const [activeExtraCharges, shipmentInvoices, shipmentTransactionsNotAddedToInvoice] =
    await Promise.all([
      db
        .select()
        .from(extraCharges)
        .where(
          and(
            eq(extraCharges.shipmentId, shipmentId as number),
            eq(extraCharges.status, 'Pending'),
          ),
        ),
      getTaiShipmentInvoices(shipmentId as number),
      db
        .select()
        .from(shipmentTransactions)
        .where(
          and(
            eq(shipmentTransactions.shipmentId, shipmentId as number),
            eq(shipmentTransactions.isAddedToTaiInvoice, false),
            eq(shipmentTransactions.transactionId, transaction.transactionId),
            or(
              isNull(shipmentTransactions.status),
              not(inArray(shipmentTransactions.status, excludedStatuses)),
            ),
          ),
        ),
    ]);

  logger.info(
    '<initTransactionInTaiInvoices> - shipmentTransactionsNotAddedToInvoice:',
    shipmentTransactionsNotAddedToInvoice,
  );

  const shipmentHavePendingTransaction = !!shipmentTransactionsNotAddedToInvoice.find(
    (transaction) => transaction?.status === StripeTransactionStatuses.Pending,
  );
  const shipmentPaymentStatus =
    activeExtraCharges.length > 1
      ? shipmentPaymentStatuses.awaiting_payment
      : shipmentHavePendingTransaction
      ? shipmentPaymentStatuses.pending
      : shipmentPaymentStatuses.paid;

  logger.info(
    `<initTransactionInTaiInvoices> - update shipmentPaymentStatus to - ${shipmentPaymentStatus}`,
  );

  await db
    .update(shipments)
    .set({
      paymentStatus: shipmentPaymentStatus,
    })
    .where(eq(shipments.shipmentId, shipmentId as number));

  logger.info('<initTransactionInTaiInvoices> - shipmentInvoices:', shipmentInvoices);

  await shipmentInvoices.reduce(async (accPromise, invoice) => {
    return accPromise.then(async () => {
      if (invoice.totalAmount === invoice.totalAmountApplied) {
        return;
      }
      logger.info('<initTransactionInTaiInvoices> - invoice.totalAmount', {
        totalAmount: invoice.totalAmount,
        totalAmountApplied: invoice.totalAmountApplied,
      });

      await initTransactionsInTaiInvoice(shipmentTransactionsNotAddedToInvoice, invoice);
    });
  }, Promise.resolve());
};
