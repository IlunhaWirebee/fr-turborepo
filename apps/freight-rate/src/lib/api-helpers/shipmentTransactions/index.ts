import { excludedStatuses } from '@/constants/dwolla';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { logger } from '@/lib/services/logsApiProvider';
import { db } from '@/server/db';
import { Shipment, shipments, ShipmentTransaction, shipmentTransactions } from '@/server/db/schema';
import { and, eq, inArray, isNotNull, isNull, not, or } from 'drizzle-orm';

import Stripe from 'stripe';
import { Auth0_TokenUserData } from '@/@types/main';
import { StripePaymentTypes } from '@/@types/Payments';
import { sendStripePaymentEmail } from '@/lib/api-helpers/sendEmails';
import {
  getStripeChargeInfo,
  getStripeCustomerInfo,
  getStripePaymentIntent,
} from '@/lib/api-helpers/stripe';

/**
 * Get shipment transaction by transaction id
 * @param transactionId string
 * @returns ShipmentTransaction | undefined
 */
export const getShipmentTransactionByTransactionId = async (
  transactionId: string,
): Promise<ShipmentTransaction | undefined> => {
  try {
    return db.query.shipmentTransactions.findFirst({
      where: eq(shipmentTransactions.transactionId, transactionId),
    });
  } catch (error: any) {
    logger.error(
      `<getShipmentTransactionByTransactionId> transaction id - ${transactionId} error`,
      error,
    );
    return;
  }
};

/**
 * Get shipment pending transactions by shipment id
 * @param shipmentId number
 * @returns ShipmentTransaction[] | undefined
 */
export const getShipmentPendingTransactionsByShipmentId = async (
  shipmentId: number,
): Promise<ShipmentTransaction[] | undefined> => {
  try {
    return db.query.shipmentTransactions.findMany({
      where: and(
        eq(shipmentTransactions.shipmentId, shipmentId),
        eq(shipmentTransactions.status, StripeTransactionStatuses.Pending),
      ),
    });
  } catch (error: any) {
    logger.error(
      `<getShipmentPendingTransactionsByShipmentId> shipment id - ${shipmentId} error`,
      error,
    );
    return;
  }
};
/**
 * Get shipment transactions by shipment id
 * @param shipmentId string
 * @returns ShipmentTransaction[] | undefined
 */
export const getAllShipmentTransactionsByShipmentId = async ({
  shipmentId,
}: {
  shipmentId: number;
}): Promise<ShipmentTransaction[] | undefined> => {
  try {
    return db.query.shipmentTransactions.findMany({
      where: eq(shipmentTransactions.shipmentId, shipmentId),
    });
  } catch (error: any) {
    logger.error(
      `<getAllShipmentTransactionsByShipmentId> shipmentId - ${shipmentId} error`,
      error,
    );
    return;
  }
};

/**
 * Get active shipment transaction by shipment id
 * @param shipmentId number
 * @returns ShipmentTransaction | undefined
 */
export const getActiveShipmentTransactionsByShipmentId = async (
  shipmentId: number,
): Promise<ShipmentTransaction[] | undefined> => {
  try {
    return db.query.shipmentTransactions.findMany({
      where: and(
        eq(shipmentTransactions.shipmentId, shipmentId),
        or(
          isNull(shipmentTransactions.status),
          not(inArray(shipmentTransactions.status, excludedStatuses)),
        ),
      ),
    });
  } catch (error: any) {
    logger.error(
      `<getActiveShipmentTransactionsByShipmentId> shipment id - ${shipmentId} error`,
      error,
    );
    return;
  }
};
/**
 * Get active and not refunded shipment transaction by transaction id
 * @param transactionId number
 * @returns ShipmentTransaction | undefined
 */
export const getActiveNotRefundedShipmentTransactionByTransactionId = async (
  transactionId: string,
): Promise<ShipmentTransaction | undefined> => {
  try {
    return db.query.shipmentTransactions.findFirst({
      where: and(
        eq(shipmentTransactions.transactionId, transactionId),
        or(isNull(shipmentTransactions.totalRefunded), eq(shipmentTransactions.totalRefunded, 0)),
        or(
          isNull(shipmentTransactions.status),
          not(inArray(shipmentTransactions.status, excludedStatuses)),
        ),
      ),
    });
  } catch (error: any) {
    logger.error(
      `<getActiveNotRefundedShipmentTransactionByTransactionId> transactionId - ${transactionId} error`,
      error,
    );
    return;
  }
};

/**
 * Get refunded transaction by transaction id
 * @param transactionId string
 * @returns ShipmentTransaction[] | undefined
 */
export const getRefundedTransactionByTransactionId = async (
  transactionId: string,
): Promise<ShipmentTransaction | undefined> => {
  try {
    return db.query.shipmentTransactions.findFirst({
      where: and(
        eq(shipmentTransactions.transactionId, transactionId),
        eq(shipmentTransactions.totalAmount, 0),
        isNotNull(shipmentTransactions.totalRefunded),
      ),
    });
  } catch (error: any) {
    logger.error(
      `<getRefundedTransactionByTransactionId> transactionId - ${transactionId} error`,
      error,
    );
    return;
  }
};

/**
 * Update shipment transaction by transaction ID.
 * @param {string} transactionId - The ID of the shipment.
 * @param {Partial<Omit<ShipmentTransaction, 'id' | 'createdAt' | 'updatedAt'>>} values - The values to set.
 * @returns {Promise<void>}
 **/
export const updateShipmentTransactionById = async ({
  internalTransactionId,
  values,
}: {
  internalTransactionId: number;
  values: Partial<Omit<ShipmentTransaction, 'id' | 'createdAt' | 'updatedAt'>>;
}): Promise<void> => {
  try {
    await db
      .update(shipmentTransactions)
      .set({ ...values })
      .where(eq(shipmentTransactions.id, internalTransactionId));
  } catch (error: any) {
    logger.error(
      `<updateShipmentTransactionById> internal transaction ID ${internalTransactionId}, status - ${status} error`,
      error,
    );
  }
};

/**
 * Get all shipment transactions not added to invoice by shipment id
 * @param shipmentId number
 * @returns ShipmentTransaction[] | undefined
 */
export const getAllShipmentTransactionsNotAddedToInvoiceByShipmentId = ({
  shipmentId,
}: {
  shipmentId: number;
}): Promise<ShipmentTransaction[] | undefined> => {
  try {
    return db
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
      );
  } catch (error: any) {
    logger.error(
      `<getAllShipmentTransactionsNotAddedToInvoiceByShipmentId> shipment id - ${shipmentId} error`,
      error,
    );
    return;
  }
};

/**
 * Delete a shipment transaction by transaction ID.
 * @param {number} transactionId - The ID of the shipment transaction to delete.
 * @returns {Promise<void>}
 * */
export const deleteFRTransaction = async (transactionId: number) => {
  try {
    await db.delete(shipmentTransactions).where(eq(shipmentTransactions.id, transactionId));
  } catch (error: any) {
    logger.error(`<deleteFRTransaction> transaction id - ${transactionId} error`, error);
  }
};

/**
 * Unassign transaction from invoice by id
 * @param id number
 * @returns {Promise<void>}
 */
export const unassignTransactionFromInvoiceById = async (id: number) => {
  try {
    await db
      .update(shipmentTransactions)
      .set({
        taiInvoicePaymentLineItemId: null,
        isPaymentFromTai: false,
        totalAmountAppliedToInvoice: null,
        isAddedToTaiInvoice: false,
      })
      .where(eq(shipmentTransactions.id, id));
  } catch (error: any) {
    logger.error(`<unassignTransactionFromInvoice> transaction id - ${id} error`, error);
  }
};

export const createRefundTransaction = async ({
  shipmentTransaction,
  totalRefunded,
  refundedTransactionId,
  status = StripeTransactionStatuses.Refunded,
}) => {
  try {
    const { insertId } = await db.insert(shipmentTransactions).values({
      companyId: shipmentTransaction.companyId,
      shipmentId: shipmentTransaction.shipmentId,
      stripeCustomerId: shipmentTransaction.stripeCustomerId,
      method: shipmentTransaction.method,
      status,
      lastFour: shipmentTransaction.lastFour,
      cardType: shipmentTransaction.cardType,
      expMonth: shipmentTransaction.expMonth,
      expYear: shipmentTransaction.expYear,
      bankAccountType: shipmentTransaction.bankAccountType,
      bankAccountLast4: shipmentTransaction.bankAccountLast4,
      bankAccountName: shipmentTransaction.bankAccountName,
      totalAmount: 0,
      totalRefunded: totalRefunded,
      transactionId: refundedTransactionId,
      transactionDate: new Date().toISOString(),
    });

    await db
      .update(shipmentTransactions)
      .set({
        refundedTransactionInternalId: parseInt(insertId),
      })
      .where(eq(shipmentTransactions.id, shipmentTransaction.id));
  } catch (error: any) {
    logger.error(`<createRefundTransaction> error`, error);
  }
};

/**
 * Save Stripe transaction to the database
 * @param paymentIntent - The Stripe PaymentIntent object.
 * @param companyId - The ID of the company associated with the transaction.
 * @param shipmentId - The ID of the shipment associated with the transaction.
 * @param userData - The user data associated with the transaction.
 * @returns {Promise<void>}
 */
export const saveStripeTransaction = async (
  paymentIntent: Stripe.PaymentIntent,
  companyId: string,
  shipmentId: number,
  userData: Auth0_TokenUserData,
) => {
  try {
    const stripePI = await getStripePaymentIntent(paymentIntent.id);
    const [chargeInfo, customerInfo]: [Stripe.Charge, Stripe.Customer | Stripe.DeletedCustomer] =
      await Promise.all([
        getStripeChargeInfo(stripePI.latest_charge as string),
        getStripeCustomerInfo(stripePI.customer as string),
      ]);

    let transaction: any = {
      companyId,
      shipmentId,
      transactionId: chargeInfo.id,
      transactionDate: new Date(chargeInfo.created * 1000).toISOString(),
      stripeCustomerId: chargeInfo.customer as string,
      method: chargeInfo?.payment_method_details?.type,
      totalAmount: chargeInfo.amount / 100,
      totalRefunded: chargeInfo?.amount_refunded ? chargeInfo.amount_refunded / 100 : 0,
      status: chargeInfo.status,
      paidByAuth0UserId: userData.sub,
    };

    if (chargeInfo.payment_method_details?.type === 'card') {
      transaction.cardType = chargeInfo?.payment_method_details?.card?.brand;
      transaction.expMonth = chargeInfo?.payment_method_details?.card?.exp_month;
      transaction.expYear = chargeInfo?.payment_method_details?.card?.exp_year;
      transaction.lastFour = chargeInfo?.payment_method_details?.card?.last4;
    }

    if (chargeInfo.payment_method_details?.type === 'us_bank_account') {
      transaction.bankAccountName = chargeInfo?.payment_method_details?.us_bank_account?.bank_name;
      transaction.bankAccountType =
        chargeInfo?.payment_method_details?.us_bank_account?.account_type;
      transaction.bankAccountLast4 = chargeInfo?.payment_method_details?.us_bank_account?.last4;
      transaction.status = StripeTransactionStatuses.Pending;
    }

    await db.insert(shipmentTransactions).values(transaction);

    if (customerInfo.deleted) {
      return;
    }

    sendStripePaymentEmail(
      userData,
      chargeInfo,
      customerInfo as Stripe.Customer,
      shipmentId,
      chargeInfo.payment_method_details?.type as StripePaymentTypes,
    );
  } catch (error) {
    logger.error(
      `<saveStripeTransaction> shipmentId - ${shipmentId}; companyId - ${companyId}; paymentIntent - ${JSON.stringify(
        paymentIntent,
      )}; error`,
      error,
    );
  }
};

/**
 * Update shipment by shipmentId
 * @param {Partial<Shipment>} body - The values to set.
 * @param {number} shipmentId - The ID of the shipment to update.
 * @returns {Promise<void>}
 **/
export const updateShipment = async ({
  body,
  shipmentId,
}: {
  body: Partial<Shipment>;
  shipmentId: number;
}) => {
  try {
    await db
      .update(shipments)
      .set({
        ...body,
      })
      .where(eq(shipments.shipmentId, shipmentId));
  } catch (error: any) {
    logger.error(`<updateShipment> shipmentId - ${shipmentId} error`, error);
  }
};
