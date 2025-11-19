import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { logger } from '@/lib/services/logsApiProvider';
import { QuickBooksRefreshToken, quickBooksRefreshTokens } from '@/server/db/schema';
import { getQuickBooksAccessToken } from '@/lib/api-helpers/quickBooks/getAccessToken';
import axios from 'axios';
import { QuickBooksBill, QuickBooksBillPayment, QuickBooksVendor } from '@/@types/QuickBooks';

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
 * @returns {Promise<QuickBooksVendor | undefined>} The created QuickBooks vendor object or undefined if an error occurred.
 */
export async function createQuickBooksVendor(vendorBody: {
  displayName: string;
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
    // @TODO - make full update of a vendor after creation

    return response.data?.Vendor;
  } catch (error: any) {
    logger.error(`<createQuickBooksVendor> Error: ${error}`, {
      errorBody: JSON.stringify(error?.response?.data),
    });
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
}): Promise<QuickBooksBill | undefined> {
  const accessToken = await getQuickBooksAccessToken();

  if (!accessToken) {
    logger.error(`<createQuickBooksBill> Error: No access token found`);
    return;
  }
  const urlencoded = new URLSearchParams();
  urlencoded.append('minorversion', '75');

  const accountRefId = '8'; // Bank Charges type

  const body = {
    Line: [
      {
        DetailType: 'AccountBasedExpenseLineDetail',
        Amount: billBody.amount,
        Id: '0',
        AccountBasedExpenseLineDetail: {
          AccountRef: {
            value: accountRefId,
          },
        },
      },
    ],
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

    return response.data?.Bill;
  } catch (error) {
    logger.error(`<createQuickBooksBill> Error: ${error}`);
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
