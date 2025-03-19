import axios from 'axios';
import { buildQueryParams } from './utils';
import {
  CreateDwollaUnverifiedCustomersBody,
  CustomersApiResponse,
  DwollaBankAccount,
  DwollaFundingSourceResponse,
  DwollaTransfersResponse,
} from '@/@types/Dwolla';

const baseUrl = process.env.NEXT_PRIVATE_DWOLLA_API_URL;
const apiKey = process.env.NEXT_PRIVATE_DWOLLA_API_KEY;
const apiSecret = process.env.NEXT_PRIVATE_DWOLLA_API_SECRET;

const getHeaders = (access_token: string) => {
  return {
    'Content-Type': 'application/vnd.dwolla.v1.hal+json',
    Accept: 'application/vnd.dwolla.v1.hal+json',
    Authorization: `Bearer ${access_token}`,
  };
};

const basicToken = Buffer.from(`${apiKey}:${apiSecret}`).toString('base64');

export const getDwollaApiAccessToken = async (): Promise<string> => {
  const { data } = await axios.post(
    `${baseUrl}/token`,
    { grant_type: 'client_credentials' },
    {
      headers: {
        Authorization: `Basic ${basicToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    },
  );
  return data.access_token;
};
export const createDwollaUnverifiedCustomers = async (
  body: CreateDwollaUnverifiedCustomersBody,
  access_token: string,
): Promise<any> => {
  const response = await axios.post(`${baseUrl}/customers`, body, {
    headers: getHeaders(access_token),
  });
  return response.data;
};

export const getDwollaCustomerByEmail = async (
  email: string,
  access_token: string,
): Promise<CustomersApiResponse> => {
  const response = await axios.get(
    `${baseUrl}/customers?${buildQueryParams({
      email: email,
      limit: 1,
    })}`,
    { headers: getHeaders(access_token) },
  );
  return response.data;
};

export const createDwollaFundingSource = async (
  customerId: string,
  bankData: DwollaBankAccount,
  access_token: string,
): Promise<string> => {
  const response = await axios.post(
    `${baseUrl}/customers/${customerId}/funding-sources`,
    bankData,
    { headers: getHeaders(access_token) },
  );

  return response.headers['location'];
};
export const initMicroDeposits = async (
  fundingSourceId: string,
  access_token: string,
): Promise<string> => {
  const response = await axios.post(
    `${baseUrl}/funding-sources/${fundingSourceId}/micro-deposits`,
    {},
    { headers: getHeaders(access_token) },
  );

  return response.headers['location'];
};

export const getMicroDeposit = async (
  fundingSourceId: string,
  access_token: string,
): Promise<string> => {
  const response = await axios.get(
    `${baseUrl}/funding-sources/${fundingSourceId}/micro-deposits`,

    { headers: getHeaders(access_token) },
  );

  return response.data;
};
export const verifyMicroDeposits = async (
  fundingSourceId: string,
  microDeposit1: string,
  microDeposit2: string,
  access_token: string,
): Promise<string> => {
  const response = await axios.post(
    `${baseUrl}/funding-sources/${fundingSourceId}/micro-deposits`,
    {
      amount1: {
        value: microDeposit1,
        currency: 'USD',
      },
      amount2: {
        value: microDeposit2,
        currency: 'USD',
      },
    },
    { headers: getHeaders(access_token) },
  );

  return response.headers['location'];
};
export const getFundingSourceById = async (
  fundingSourceId: string,
  access_token: string,
): Promise<DwollaFundingSourceResponse> => {
  const response = await axios.get(`${baseUrl}/funding-sources/${fundingSourceId}`, {
    headers: getHeaders(access_token),
  });

  return response.data;
};

export function extractFundingSourceId(exchangeHref: string): string {
  const pattern = /\/funding-sources\/([\w-]+)$/i;
  const matches = exchangeHref.match(pattern);

  return matches ? matches[1] : '';
}
export function extractTransferId(exchangeHref: string): string {
  const pattern = /\/transfers\/([\w-]+)$/i;
  const matches = exchangeHref.match(pattern);

  return matches ? matches[1] : '';
}
export const createDwollaWebhook = async (link: string, access_token: string) => {
  const response = await axios.post(
    `${baseUrl}/webhook-subscriptions`,
    {
      url: link,
      secret: process.env.NEXT_PRIVATE_DWOLLA_WEBHOOK_SECRET,
    },
    { headers: getHeaders(access_token) },
  );

  return response.headers['location'];
};
export const getDwollaWebhooks = async (access_token: string) => {
  const response = await axios.get(`${baseUrl}/webhook-subscriptions`, {
    headers: getHeaders(access_token),
  });
  return response.data;
};
export const deleteDwollaWebhook = async (webhookId: string, access_token: string) => {
  const response = await axios.delete(`${baseUrl}/webhook-subscriptions/${webhookId}`, {
    headers: getHeaders(access_token),
  });
  return response.data;
};

export const removeDwollaFS = async (fundingSourceId: string, access_token: string) => {
  const response = await axios.post(
    `${baseUrl}/funding-sources/${fundingSourceId}`,
    {
      removed: true,
    },
    { headers: getHeaders(access_token) },
  );

  return response.data;
};

export const createDwollaTransfer = async (
  fundingSourceId: string,
  amount: number,
  access_token: string,
) => {
  const response = await axios.post(
    `${baseUrl}/transfers`,
    {
      _links: {
        source: {
          href: `${baseUrl}/funding-sources/${fundingSourceId}`,
        },
        destination: {
          href: `${baseUrl}/funding-sources/${process.env.NEXT_PRIVATE_DWOLLA_SOTERIA_FS}`,
        },
      },
      amount: {
        currency: 'USD',
        value: amount,
      },
    },
    { headers: getHeaders(access_token) },
  );

  return response.headers['location'];
};

export const cancelTransfer = async (transferId: string, access_token: string) => {
  const response = await axios.post(
    `${baseUrl}/transfers/${transferId}`,
    {
      status: 'cancelled',
    },
    { headers: getHeaders(access_token) },
  );

  return response.data;
};

export const getDwollaLastWeekTransactions = async (
  access_token: string,
  customerId: string,
  startDate: string,
): Promise<DwollaTransfersResponse> => {
  const response = await axios.get(
    `${baseUrl}/customers/${customerId}/transfers?startDate=${startDate}`,
    {
      headers: getHeaders(access_token),
    },
  );
  return response.data;
};
