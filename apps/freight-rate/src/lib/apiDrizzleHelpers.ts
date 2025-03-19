import { db } from '@/server/db';
import { eq } from 'drizzle-orm';
import { serverErrorsConstants } from '@/constants/server';
import { TaiShipmentResponse } from '@/@types/TAI';
import {
  itemCatalog,
  shipmentStops,
  shipmentsDocuments,
  shipmentTransactions,
} from '@/server/db/schema';
import { allPackageTypes } from '@/components/LineItems/Constants';
import Stripe from 'stripe';
import { Auth0_TokenUserData } from '@/@types/main';
import {
  getStripeChargeInfo,
  getStripeCustomerInfo,
  getStripePaymentIntent,
} from './api-helpers/stripe';
import { apiHelpers } from './apiHelpers';
import { StripeTransactionStatuses } from '@/constants/stripe';
import { StripePaymentTypes } from '@/@types/Payments';

export const apiDrizzleHelpers = () => {
  async function checkIfTokenExistsInDb(token: string, table: any) {
    const linkLifetimeTokenData = await db
      .select()
      .from(table)
      .limit(1)
      .where(eq(table.token, token));

    if (linkLifetimeTokenData.length === 0) {
      return {
        error: 'Token not found',
        errorCode: serverErrorsConstants.linkExpired,
        success: false,
      };
    }

    return { success: true, id: linkLifetimeTokenData[0]?.id };
  }
  async function saveLifetimeToken(email: string, token: string, table: any) {
    const emailResetData = await db.select().from(table).where(eq(table.email, email));

    if (emailResetData.length > 0) {
      await db
        .update(table)
        .set({
          email,
          token,
        })
        .where(eq(table.id, emailResetData[0].id));
      return;
    }

    await db.insert(table).values({
      email,
      token,
    });
  }
  async function clearLifetimeToken(id: number, table: any) {
    return await db.update(table).set({ token: null }).where(eq(table.id, id));
  }

  return { checkIfTokenExistsInDb, saveLifetimeToken, clearLifetimeToken };
};

export const updateShipmentDocuments = async (shipmentId: number, documents: any[]) => {
  if (!documents.length) {
    return;
  }
  await db.delete(shipmentsDocuments).where(eq(shipmentsDocuments.shipmentId, shipmentId));
  const newDocuments = documents.map((document) => {
    return { shipmentId, ...document };
  });
  await db.insert(shipmentsDocuments).values(newDocuments);
};

export const updateShipmentStops = async (shipmentId: number, stops: any) => {
  await db.delete(shipmentStops).where(eq(shipmentStops.shipmentId, shipmentId));
  const newStops = stops.map((stop) => {
    return { shipmentId, ...stop };
  });
  await db.insert(shipmentStops).values(newStops);
};

export const insertItemCatalogData = async (
  shipmentBody: TaiShipmentResponse,
  insertId: string,
  isShipmentItem: boolean = true,
) => {
  const itemsCatalog = shipmentBody.commodities.map((commodity) => {
    const weight = !!commodity.handlingQuantity
      ? commodity.weightTotal / commodity.handlingQuantity
      : commodity.weightTotal;
    return {
      companyId: shipmentBody.customer.billToOrganizationId.toString(),
      staffId: shipmentBody.customer.staffID.toString(),
      itemDescription: commodity.description,
      nmfc: commodity.nmfc,
      weight: weight,
      quantity: commodity.handlingQuantity,
      packaging:
        commodity.packagingType.toString() === 'Pallet'
          ? '120'
          : allPackageTypes.find((item) => item.label === commodity.packagingType)?.value,
      length: commodity.length,
      width: commodity.width,
      height: commodity.height,
      freightClass: commodity.freightClass,
      hazardousMaterials: commodity.hazardousMaterial,
      UNNumber: commodity.unNumber,
      packingGroup: commodity.packingGroup,
      shipmentTableId: isShipmentItem ? insertId : null,
      quoteTableId: isShipmentItem ? null : insertId,
      quoteLineItem: isShipmentItem ? false : true,
    };
  });

  await db.insert(itemCatalog).values(itemsCatalog);
};
export const updateItemCatalogData = async (
  shipmentBody: TaiShipmentResponse,
  insertId: number,
) => {
  const itemsCatalog = shipmentBody.commodities.map((commodity) => {
    return {
      companyId: shipmentBody.customer.billToOrganizationId.toString(),
      staffId: shipmentBody.customer.staffID.toString(),
      itemDescription: commodity.description,
      nmfc: commodity.nmfc,
      weight: commodity.weightTotal / commodity.handlingQuantity,
      quantity: commodity.handlingQuantity,
      shipmentTableId: insertId,
      packaging:
        commodity.packagingType.toString() === 'Pallet'
          ? '120'
          : allPackageTypes.find((item) => item.label === commodity.packagingType)?.value,
      length: commodity.length,
      width: commodity.width,
      height: commodity.height,
      freightClass: commodity.freightClass,
      hazardousMaterials: commodity.hazardousMaterial,
      UNNumber: commodity.unNumber,
      packingGroup: commodity.packingGroup,
    };
  });
  await db.delete(itemCatalog).where(eq(itemCatalog.shipmentTableId, insertId));
  await db.insert(itemCatalog).values(itemsCatalog);
};

export const saveStripeTransaction = async (
  paymentIntent: Stripe.PaymentIntent,
  companyId: string,
  shipmentId: number,
  userData: Auth0_TokenUserData,
) => {
  const { sendStripePaymentEmail } = apiHelpers();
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
    transaction.bankAccountType = chargeInfo?.payment_method_details?.us_bank_account?.account_type;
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
};
