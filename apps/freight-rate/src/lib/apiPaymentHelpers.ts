import { taiApiHelpers } from './taiApiHelpers';
import {
  extraCharges,
  invoices,
  ShipmentTransaction,
  shipmentTransactions,
} from '@/server/db/schema';
import { and, eq } from 'drizzle-orm';
import { ShipmentPaymentStatuses, TaiInvoice } from '@/@types/Shipments';
import { db } from '@/server/db';
import { cleanAndLimitTransactionId, roundToTwoDigitsAfterComma } from './helpers';
import { logger } from './services/logsApiProvider';
import { DWOLLA_PROCESSED_STATUS } from '@/constants/dwolla';
import { StripePaymentTypes } from '@/@types/Payments';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { shipmentPaymentStatuses } from '@/components/Dashboard/Shipments/ShipmentsStatus';
import { getAllShipmentTransactionsNotAddedToInvoiceByShipmentId } from '@/lib/api-helpers/shipmentTransactions';
import { updateShipmentPaymentStatusByShipmentId } from '@/lib/api-helpers/shipments';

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
        currentTransaction.status === StripeTransactionStatuses.Failed ||
        !!currentTransaction.refundedTransactionInternalId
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
      const taiInvoicePaymentLineItemId = await getTaiInvoicePaymentLineItemId({
        shipmentId: invoiceBody.shipmentId,
        checkRef: transactionId,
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
}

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
 * await syncTransactionsWithTaiInvoices(transaction);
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
export const syncTransactionsWithTaiInvoices = async (transaction: ShipmentTransaction) => {
  const { shipmentId } = transaction;

  logger.info('<syncTransactionsWithTaiInvoices> - transaction:', transaction);

  if (
    transaction.status === StripeTransactionStatuses.Pending ||
    transaction.totalRefunded ||
    transaction.status === StripeTransactionStatuses.Failed
  ) {
    logger.warn('<syncTransactionsWithTaiInvoices> - transaction is pending, refunded or failed');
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
            eq(extraCharges.status, ShipmentPaymentStatuses.PENDING),
          ),
        ),
      getTaiShipmentInvoices(shipmentId as number),
      getAllShipmentTransactionsNotAddedToInvoiceByShipmentId({
        shipmentId: shipmentId,
      }),
    ]);

  logger.info(
    '<syncTransactionsWithTaiInvoices> - shipmentTransactionsNotAddedToInvoice:',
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
    `<syncTransactionsWithTaiInvoices> - update shipmentPaymentStatus to - ${shipmentPaymentStatus}`,
  );

  await updateShipmentPaymentStatusByShipmentId({
    shipmentId: shipmentId,
    paymentStatus: shipmentPaymentStatus,
  });

  logger.info('<syncTransactionsWithTaiInvoices> - shipmentInvoices:', shipmentInvoices);

  await shipmentInvoices.reduce(async (accPromise, invoice) => {
    return accPromise.then(async () => {
      if (invoice.totalAmount === invoice.totalAmountApplied) {
        return;
      }
      logger.info('<syncTransactionsWithTaiInvoices> - invoice.totalAmount', {
        totalAmount: invoice.totalAmount,
        totalAmountApplied: invoice.totalAmountApplied,
      });

      await initTransactionsInTaiInvoice(shipmentTransactionsNotAddedToInvoice, invoice);
    });
  }, Promise.resolve());
};
