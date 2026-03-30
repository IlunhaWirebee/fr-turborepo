import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { logger } from '@/lib/services/logsApiProvider';
import { QuickBooksRefreshToken, quickBooksRefreshTokens } from '@/server/db/schema';
import { getQuickBooksAccessToken } from '@/lib/api-helpers/quickBooks/getAccessToken';
import axios from 'axios';
import {
  QuickBooksBill,
  QuickBooksBillPayment,
  QuickBooksTerm,
  QuickBooksVendorCredit,
  QuickBooksVendor,
} from '@/@types/QuickBooks';
import { TAIWebhookBill } from '@/@types/TAI';

const qbAccountId = process.env.NEXT_PRIVATE_QUICK_BOOKS_ACCOUNT_ID;
const qbUrl = process.env.NEXT_PRIVATE_QUICK_BOOKS_API_URL;

/**
 * Fetches the QuickBooks refresh token from the database.
 * @returns {Promise<QuickBooksRefreshToken | undefined>} The QuickBooks refresh token object or null if not found.
 */
export async function getQuickBooksRefreshToken(): Promise<QuickBooksRefreshToken | undefined> {
  try {
    return (await db.query.quickBooksRefreshTokens.findFirst()) as
      | QuickBooksRefreshToken
      | undefined;
  } catch (error) {
    logger.error(`<getQuickBooksRefreshToken> Error: ${error}`);
    return;
  }
}

/**
 * Updates the QuickBooks refresh token in the database.
 * @param {number} id - The ID of the refresh token record to update.
 * @param {string} refreshToken - The new refresh token value.
 * @returns {Promise<string | null>} The updated refresh token or null if not found.
 */
export async function updateQuickBooksRefreshToken({
  id,
  refreshToken,
}: {
  id: number;
  refreshToken: string;
}): Promise<void> {
  try {
    await db
      .update(quickBooksRefreshTokens)
      .set({
        refreshToken,
      })
      .where(eq(quickBooksRefreshTokens.id, id));
  } catch (error) {
    logger.error(`<updateQuickBooksRefreshToken> Error: ${error}`);
  }
}

/**
 * Queries QuickBooks for a vendor by company name.
 * @param {string} companyName - The name of the company to search for.
 * @returns {Promise<QuickBooksVendor | undefined>} The QuickBooks vendor object or undefined if not found.
 */
export async function queryVendorByCompanyName(
  companyName: string,
): Promise<QuickBooksVendor | undefined> {
  const accessToken = await getQuickBooksAccessToken();

  if (!accessToken) {
    logger.error(`<queryVendorByCompanyName> Error: No access token found`);
    return;
  }

  try {
    const urlencoded = new URLSearchParams();

    urlencoded.append('query', `select * from vendor where DisplayName = '${companyName}'`);
    urlencoded.append('minorversion', '75');

    const response = await axios.get(
      `${qbUrl}/v3/company/${qbAccountId}/query?${urlencoded.toString()}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    );
    return response.data?.QueryResponse?.Vendor?.[0];
  } catch (error) {
    logger.error(`<queryVendorByCompanyName> Error: ${error}`);
  }
}

/**
 * Creates a new vendor in QuickBooks.
 * @param {any} vendorBody - The vendor data to create.
 * @param {any} quickBooksTermsName - The name of the QuickBooks terms to associate with the vendor. For example, "Net 30".
 * @returns {Promise<QuickBooksVendor | undefined>} The created QuickBooks vendor object or undefined if an error occurred.
 */
export async function createQuickBooksVendor(vendorBody: {
  displayName: string;
  quickBooksTermsName: string;
  vendorPhone: string;
  vendorAddress: QuickBooksVendor['BillAddr'];
  email: string;
}): Promise<QuickBooksVendor | undefined> {
  const body = {
    DisplayName: vendorBody.displayName,
  };

  const accessToken = await getQuickBooksAccessToken();

  if (!accessToken) {
    logger.error(`<queryVendorByCompanyName> Error: No access token found`);
    return;
  }
  const urlencoded = new URLSearchParams();
  urlencoded.append('minorversion', '75');
  try {
    const response = await axios.post(
      `${qbUrl}/v3/company/${qbAccountId}/vendor?${urlencoded.toString()}`,
      body,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    );
    const paymentTerm = await getQuickBooksNetTermsByName(vendorBody.quickBooksTermsName);
    const updatedVendor = await updateQuickBooksVendor({
      Id: response.data?.Vendor.Id,
      SyncToken: response.data?.Vendor.SyncToken,
      DisplayName: vendorBody.displayName,
      CompanyName: vendorBody.displayName,
      TermRef: {
        value: paymentTerm.Id,
      },
      BillAddr: vendorBody.vendorAddress,
      PrimaryPhone: {
        FreeFormNumber: vendorBody.vendorPhone,
      },
      PrimaryEmailAddr: {
        Address: vendorBody.email,
      },
    });

    return updatedVendor;
  } catch (error: any) {
    logger.error(`<createQuickBooksVendor> Error: ${error}`, {
      errorBody: JSON.stringify(error?.response?.data),
    });
  }
}
/**
 * Updates an existing vendor in QuickBooks.
 * @param {any} vendorBody - The vendor data to update.
 * @returns {Promise<QuickBooksVendor | undefined>} The updated QuickBooks vendor object or undefined if an error occurred.
 */
export async function updateQuickBooksVendor(
  vendorBody: Partial<QuickBooksVendor>,
): Promise<QuickBooksVendor | undefined> {
  const accessToken = await getQuickBooksAccessToken();

  if (!accessToken) {
    logger.error(`<updateQuickBooksVendor> Error: No access token found`);
    return;
  }
  const urlencoded = new URLSearchParams();
  urlencoded.append('minorversion', '75');
  try {
    const response = await axios.post(
      `${qbUrl}/v3/company/${qbAccountId}/vendor?${urlencoded.toString()}`,
      vendorBody,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    );

    return response.data?.Vendor;
  } catch (error: any) {
    logger.error(`<updateQuickBooksVendor> Error: ${error}`, {
      errorBody: JSON.stringify(error?.response?.data),
    });
  }
}

/**
 * Fetches QuickBooks net terms by name.
 * @param {string} termsName - The name of the terms to search for (e.g., "Net 30").
 * @returns {Promise<QuickBooksTerm | undefined>} The QuickBooks term object or undefined if not found.
 */
export async function getQuickBooksNetTermsByName(
  termsName: string,
): Promise<QuickBooksTerm | undefined> {
  const accessToken = await getQuickBooksAccessToken();

  if (!accessToken) {
    logger.error(`<getQuickBooksNetTermsByName> Error: No access token found`);
    return;
  }

  try {
    const urlencoded = new URLSearchParams();

    urlencoded.append('query', `select * from Term where Name = '${termsName}'`);
    urlencoded.append('minorversion', '75');

    const response = await axios.get(
      `${qbUrl}/v3/company/${qbAccountId}/query?${urlencoded.toString()}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    );
    return response.data?.QueryResponse?.Term?.[0];
  } catch (error) {
    logger.error(`<getQuickBooksNetTermsByName> Error: ${error}`);
  }
}

/**
 * Creates a new bill in QuickBooks.
 * @param {object} billBody - The bill data to create.
 * @param {number} billBody.amount - The total amount of the bill.
 * @param {string} billBody.vendorId - The QuickBooks vendor ID associated with the bill.
 * @returns {Promise<QuickBooksBill | undefined>} The created QuickBooks bill object or undefined if an error occurred.
 */
export async function createQuickBooksBill(billBody: {
  amount: number;
  vendorId: string;
  taiBill: TAIWebhookBill;
  shipmentType: string;
}): Promise<QuickBooksBill | undefined> {
  const accessToken = await getQuickBooksAccessToken();

  if (!accessToken) {
    logger.error(`<createQuickBooksBill> Error: No access token found`);
    return;
  }
  const urlencoded = new URLSearchParams();
  urlencoded.append('minorversion', '75');

  const ltlAccountRefId = process.env.NEXT_PRIVATE_QUICK_BOOKS_LTL_ACCOUNT_ID;
  const truckloadAccountRefId = process.env.NEXT_PRIVATE_QUICK_BOOKS_TRUCKLOAD_ACCOUNT_ID;
  const TRUCKLOAD_SHIPMENT_TYPE = 'Truckload';

  const accountRefId =
    billBody?.shipmentType === TRUCKLOAD_SHIPMENT_TYPE ? truckloadAccountRefId : ltlAccountRefId;

  if (!accountRefId) {
    logger.error(
      `<createQuickBooksBill> Error: Missing QuickBooks AccountRefId. ` +
        `shipmentType=${billBody?.shipmentType}, ` +
        `ltlAccountRefId=${ltlAccountRefId}, truckloadAccountRefId=${truckloadAccountRefId}`,
    );
    return;
  }

  const body = {
    Line: billBody.taiBill.lineItems.map((item) => ({
      DetailType: 'AccountBasedExpenseLineDetail',
      Amount: item.amount,
      Description: item.description,
      AccountBasedExpenseLineDetail: {
        AccountRef: {
          value: accountRefId,
        },
      },
    })),
    VendorRef: {
      value: billBody.vendorId,
    },
  };

  try {
    const response = await axios.post(
      `${qbUrl}/v3/company/${qbAccountId}/bill?${urlencoded.toString()}`,
      body,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    );

    const updatedBill = await updateQuickBooksBill({
      updateBody: {
        ...response.data?.Bill,
        DocNumber: String(billBody.taiBill.billNumber),
        TxnDate: billBody.taiBill.billDate,
        DueDate: billBody.taiBill.billDueDate,
      },
    });

    return updatedBill;
  } catch (error: any) {
    logger.error(`<createQuickBooksBill> Error: ${JSON.stringify(error)}`);
  }
}

/**
 * Creates a new vendor credit in QuickBooks.
 * @param {object} vendorCreditBody - The vendor credit data to create.
 * @param {number} vendorCreditBody.amount - The total amount of the vendor credit.
 * @param {string} vendorCreditBody.vendorId - The QuickBooks vendor ID associated with the vendor credit.
 * @returns {Promise<QuickBooksVendorCredit | undefined>} The created QuickBooks vendor credit object or undefined if an error occurred.
 */
export async function createQuickBooksVendorCredit(vendorCreditBody: {
  amount: number;
  vendorId: string;
  taiBill: TAIWebhookBill;
  shipmentType: string;
}): Promise<QuickBooksVendorCredit | undefined> {
  const accessToken = await getQuickBooksAccessToken();

  if (!accessToken) {
    logger.error(`<createQuickBooksVendorCredit> Error: No access token found`);
    return;
  }
  const urlencoded = new URLSearchParams();
  urlencoded.append('minorversion', '75');

  const ltlAccountRefId = process.env.NEXT_PRIVATE_QUICK_BOOKS_LTL_ACCOUNT_ID;
  const truckloadAccountRefId = process.env.NEXT_PRIVATE_QUICK_BOOKS_TRUCKLOAD_ACCOUNT_ID;
  const TRUCKLOAD_SHIPMENT_TYPE = 'Truckload';

  const accountRefId =
    vendorCreditBody?.shipmentType === TRUCKLOAD_SHIPMENT_TYPE
      ? truckloadAccountRefId
      : ltlAccountRefId;

  if (!accountRefId) {
    logger.error(
      `<createQuickBooksVendorCredit> Error: Missing QuickBooks AccountRefId. ` +
        `shipmentType=${vendorCreditBody?.shipmentType}, ` +
        `ltlAccountRefId=${ltlAccountRefId}, truckloadAccountRefId=${truckloadAccountRefId}`,
    );
    return;
  }

  const body = {
    TotalAmt: Math.abs(vendorCreditBody.amount),
    TxnDate: vendorCreditBody.taiBill.billDate,
    Line: vendorCreditBody.taiBill.lineItems.map((item, index) => ({
      DetailType: 'AccountBasedExpenseLineDetail',
      Amount: Math.abs(item.amount),
      Description: item.description,
      AccountBasedExpenseLineDetail: {
        AccountRef: {
          value: accountRefId,
        },
      },
    })),

    VendorRef: {
      name: vendorCreditBody.taiBill.vendor.name,
      value: vendorCreditBody.vendorId,
    },
    DocNumber: String(vendorCreditBody.taiBill.billNumber),
  };

  try {
    const response = await axios.post(
      `${qbUrl}/v3/company/${qbAccountId}/vendorcredit?${urlencoded.toString()}`,
      body,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    );

    return response.data?.VendorCredit;
  } catch (error: any) {
    logger.error(`<createQuickBooksVendorCredit> Error: ${JSON.stringify(error)}`, {
      errorBody: JSON.stringify(error?.response?.data),
    });
  }
}
/**
 * Updates an existing QuickBooks bill.
 * @param {object} updateBody - The bill data to update.
 * @returns {Promise<QuickBooksBill | undefined>} The updated QuickBooks bill object or undefined if an error occurred.
 */
export async function updateQuickBooksBill({
  updateBody,
}: {
  updateBody: QuickBooksBill;
}): Promise<QuickBooksBill | undefined> {
  const accessToken = await getQuickBooksAccessToken();

  if (!accessToken) {
    logger.error(`<updateQuickBooksBill> Error: No access token found`);
    return;
  }
  const urlencoded = new URLSearchParams();
  urlencoded.append('minorversion', '75');

  try {
    const response = await axios.post(
      `${qbUrl}/v3/company/${qbAccountId}/bill?${urlencoded.toString()}`,
      updateBody,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    );

    return response.data?.Bill;
  } catch (error) {
    logger.error(`<updateQuickBooksBill> Error: ${error}`);
  }
}

/**
 * Fetches a QuickBooks bill payment by its ID.
 * @param {string} billPaymentId - The ID of the bill payment to fetch.
 * @returns {Promise<QuickBooksBillPayment | undefined>} The QuickBooks bill payment object or undefined if not found.
 */
export async function getQuickBooksBillPaymentById(
  billPaymentId: string,
): Promise<QuickBooksBillPayment | undefined> {
  const accessToken = await getQuickBooksAccessToken();
  if (!accessToken) {
    logger.error(`<getQuickBooksBillPaymentById> Error: No access token found`);
    return;
  }

  try {
    const urlencoded = new URLSearchParams();
    urlencoded.append('minorversion', '75');

    const response = await axios.get(
      `${qbUrl}/v3/company/${qbAccountId}/billpayment/${billPaymentId}?${urlencoded.toString()}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    );

    return response.data?.BillPayment;
  } catch (error) {
    logger.error(`<getQuickBooksBillPaymentById> Error: ${error}`);
  }
}
