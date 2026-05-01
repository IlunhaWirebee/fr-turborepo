import {
  CreateCustomerAndStuffBody,
  CreateCustomerAndStuffResponse,
  CreateTaiBillPayment,
  CreateTaiStaffAccountParams,
  CreateTaiStaffAccountResponse,
  GetTaiCompanyResponse,
  GetTaiCookiesResponseType,
  ShipmentReferenceNumbers,
  ShippingQuote,
  ShippingRequest,
  TaiBill,
  TaiBillPayment,
  TaiEditCustomerResponse,
  TaiLCPCarrier,
  TaiShipmentResponse,
  TerminalInfoRequest,
  UpdateTaiCompanyBody,
  UpdateTaiOrganizationResponse,
} from '@/@types/TAI';
import axios, { AxiosResponse } from 'axios';
import { buildQueryParams } from './utils';
import {
  TaiInvoicePaymentResponse,
  TaiInvoice,
  TaiShipmentPricingDetails,
} from '@/@types/Shipments';
import { findAuthCookiesFromLogin } from './helpers';
import { logger } from './services/logsApiProvider';

export const taiPublicApiErrorLogKeyword = '<taiPublicApiError>';

type TaiPrivateApiMethod = 'post' | 'put' | 'get' | 'delete';

type TaiPrivateApiCredentials = {
  username: string;
  password: string;
};

type TaiPrivateApiMiddlewareOptions = {
  retryCount?: number;
  retryDelayMs?: number;
  onErrorFallback?: (params: {
    error: any;
    method: TaiPrivateApiMethod;
    route: string;
    body: Record<string, unknown>;
    credentials?: TaiPrivateApiCredentials | null;
  }) => Promise<any> | any;
};

const isTaiPrivateApiMiddlewareOptions = (
  value?: TaiPrivateApiCredentials | TaiPrivateApiMiddlewareOptions | null,
): value is TaiPrivateApiMiddlewareOptions => {
  return Boolean(
    value && ('retryCount' in value || 'retryDelayMs' in value || 'onErrorFallback' in value),
  );
};

const wait = (delayMs: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, delayMs));

const getErrorMessage = (error: any): string => {
  return error?.message || JSON.stringify(error);
};

const normalizeError = (error: any): Error => {
  return error instanceof Error ? error : new Error(JSON.stringify(error));
};

export const taiApiHelpers = () => {
  const updateCustomerStatus = async (
    status: boolean,
    customerId: string,
    companyName: string,
    phone: string,
    mobile: string,
  ): Promise<UpdateTaiOrganizationResponse> => {
    try {
      const body = {
        organizationId: customerId,
        name: companyName,
        enabled: status,
        phone: phone || null,
        mobile,
      };
      const { data } = await axios.put(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Customer/v2/Customers`,
        body,
        {
          headers: {
            'X-Api-Key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
          },
          timeout: 60000,
        },
      );

      return data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <updateCustomerStatus> Error updating TAI customer status`,
        {
          error,
          customerId,
          status,
        },
      );
      return;
    }
  };
  const createCustomerAndStuffInTaiWithLambda = async (
    body: CreateCustomerAndStuffBody,
  ): Promise<CreateCustomerAndStuffResponse> => {
    const { invoicingEmail, companyName, userName, phone, officeNumber } = body;
    const response = await axios.post(
      `${process.env.NEXT_AUTH_TAICLOUD_LAMBDA_API_URL}`,
      { companyName, userName, invoicingEmail, phone, officeNumber },
      {
        headers: {
          'x-api-key': `${process.env.NEXT_AUTH_TAICLOUD_LAMBDA_API_KEY}`,
        },
        timeout: 60000,
      },
    );
    return response.data;
  };
  const getQuoteRateFromTai = async (body: ShippingRequest): Promise<ShippingQuote[]> => {
    const response = await axios.put(
      `${process.env.NEXT_AUTH_TAI_API_URL}/publicapi/shipping/getRateQuote`,
      body,
    );
    return response.data;
  };
  const getTerminalInfoFromTai = async (body: TerminalInfoRequest): Promise<any> => {
    const response = await axios.get(
      `${process.env.NEXT_AUTH_TAI_API_URL}/Order/Terminals?ShipmentId=undefined&SCAC=${body.scac}&ServiceLevel=${body.serviceLevel}&OriginZip=${body.originZip}&OriginCountry=${body.originCountry}&DestinationZip=${body.destinationZip}&DestinationCountry=${body.destinationCountry}`,
    );
    return response.data;
  };

  const requestWithCookie = async (
    method: TaiPrivateApiMethod,
    route: string,
    body: Record<string, unknown>,
    cookie: string,
  ): Promise<AxiosResponse> => {
    const endpoint = `${process.env.NEXT_AUTH_TAI_API_URL}/${route}`;

    if (method === 'get') {
      return await axios.get(endpoint, {
        headers: {
          Cookie: cookie,
        },
      });
    }
    if (method === 'delete') {
      return await axios.delete(endpoint, {
        headers: {
          Cookie: cookie,
        },
      });
    }

    return await axios[method](endpoint, body, {
      headers: {
        Cookie: cookie,
      },
    });
  };

  const taiPrivateApiMiddleware = async (
    method: TaiPrivateApiMethod,
    route: string,
    body: Record<string, unknown>,
    credentialsOrOptions?: TaiPrivateApiCredentials | TaiPrivateApiMiddlewareOptions | null,
    options?: TaiPrivateApiMiddlewareOptions,
  ): Promise<any | Error> => {
    const credentials = isTaiPrivateApiMiddlewareOptions(credentialsOrOptions)
      ? null
      : credentialsOrOptions;
    const requestOptions = isTaiPrivateApiMiddlewareOptions(credentialsOrOptions)
      ? credentialsOrOptions
      : options;
    const retryCount = method === 'get' ? requestOptions?.retryCount || 0 : 0;
    const retryDelayMs = requestOptions?.retryDelayMs || 0;

    const runRequest = async (): Promise<AxiosResponse | Error> => {
      try {
        const cookieResponse = await getTaiAuthCookie(credentials);
        if (cookieResponse instanceof Error) {
          return cookieResponse;
        }
        if (cookieResponse?.cookie) {
          return await requestWithCookie(method, route, body, cookieResponse.cookie);
        } else {
          return new Error('Cookie is undefined');
        }
      } catch (error: any) {
        return normalizeError(error);
      }
    };

    let response: AxiosResponse | Error = new Error('TAI request was not executed');
    for (let attempt = 0; attempt <= retryCount; attempt += 1) {
      response = await runRequest();

      if (!(response instanceof Error)) {
        return response;
      }

      if (attempt < retryCount) {
        logger.warn(
          `<taiPrivateApiMiddleware> ${method.toUpperCase()} ${route} attempt ${
            attempt + 1
          } failed, retrying: ${getErrorMessage(response)}`,
        );

        if (retryDelayMs > 0) {
          await wait(retryDelayMs);
        }
      }
    }

    if (method !== 'get' && requestOptions?.onErrorFallback) {
      try {
        return await requestOptions.onErrorFallback({
          error: response,
          method,
          route,
          body,
          credentials,
        });
      } catch (fallbackError: any) {
        logger.error(
          `<taiPrivateApiMiddleware> Error: (fallback)${
            fallbackError?.message || JSON.stringify(fallbackError)
          }`,
        );
        return normalizeError(fallbackError);
      }
    }

    if (retryCount > 0) {
      logger.error(
        `<taiPrivateApiMiddleware> Error ${method.toUpperCase()} ${route} failed after ${
          retryCount + 1
        } attempt(s): ${getErrorMessage(response)}`,
      );
    } else {
      logger.error(
        `<taiPrivateApiMiddleware> Error ${method.toUpperCase()} ${route}: ${getErrorMessage(
          response,
        )}`,
      );
    }

    return response;
  };

  const getTaiAuthCookie = async (
    credentials?: TaiPrivateApiCredentials | null,
  ): Promise<GetTaiCookiesResponseType> => {
    const userName = process.env.NEXT_PRIVATE_TAI_ADMIN_USERNAME;
    const password = process.env.NEXT_PRIVATE_TAI_ADMIN_PASSWORD;
    const url = `${process.env.NEXT_AUTH_TAI_API_URL}/Account/Login`;
    const requestBody = credentials
      ? {
          UserName: credentials.username,
          Password: credentials.password,
        }
      : {
          UserName: userName,
          Password: password,
        };
    const loginRequestConfig = {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      maxRedirects: 0,
      validateStatus: (status: number) => status >= 200 && status < 303,
    };

    let loginResponse: AxiosResponse;
    try {
      loginResponse = await axios.post(url, requestBody, loginRequestConfig);
    } catch (error: any) {
      logger.warn(
        `<getTaiAuthCookie> Login attempt failed, retrying once: ${getErrorMessage(error)}`,
      );
      try {
        loginResponse = await axios.post(url, requestBody, loginRequestConfig);
      } catch (retryError: any) {
        throw retryError;
      }
    }

    const cookie = findAuthCookiesFromLogin(loginResponse.headers['set-cookie'] as string[]);
    return { success: true, cookie: `.ASPXAUTH=${cookie};` };
  };

  const getTaiCustomer = async (organizationId: string): Promise<GetTaiCompanyResponse> => {
    const response = await axios.get(
      `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Customer/v2/Customers?organizationId=${organizationId}`,
      {
        headers: {
          'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
        },
      },
    );
    return response.data;
  };

  const createTaiStaffAccount = async (
    params: CreateTaiStaffAccountParams,
    authKey?: string,
  ): Promise<CreateTaiStaffAccountResponse> => {
    try {
      const body = {
        staffId: params.staffId,
        login: params.email,
        password: params.password,
        organizationId: params.organizationId,
        email: params.email,
        defaultShipmentType: ['LTL'],
        staffSettings: ['HideLTL'],
        tariffSettings: ['NoRate'],
        permissions: ['ReportsBasic'],
        address: {
          country: 'USA',
        },
        contactName: params.contactName,
        enabled: true,
        phone: params.phone,
        mobile: params.mobile,
      };
      const response = await axios.post(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Staff/v2/Customer`,
        body,
        {
          headers: {
            'x-api-key': authKey ? authKey : process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <createTaiStaffAccount> Error creating TAI staff account`,
        { error, params },
      );
    }
  };
  const createTaiCustomer = async (params: {
    name: string;
    phone?: string;
    mobile?: string;
  }): Promise<{ organizationId: number } | { error: string }> => {
    try {
      const body = {
        accountingProfile: {
          paymentPreference: 'Cash',
          creditLimit: 0,
          preferredInvoicingMethod: 'Email',
          statementDeliveryFrequency: 'Never',
          collectionNoticeDeliveryFrequency: 'Never',
          invoicingAutomationMethod: 'Auto Invoice at Delivery', // old - Manually Invoice
          podRequiredWithInvoice: true,
          bolRequiredWithInvoice: true,
          includeShipmentOwnerOnInvoice: true,
          allowZeroMarginInvoiceAutomation: true,
          enablePastDueNotification: true,
          paymentTerms: 0,
        },
        parentId: process.env.NEXT_PRIVATE_TAI_ADMIN_PARENT_COMPANY_ID,
        name: params.name,
        phone: params.phone,
        mobile: params.mobile,
        enabled: true,
      };
      const response = await axios.post(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Customer/v2/Customers`,
        body,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
          },
        },
      );
      return {
        organizationId: response.data.organizationId,
      };
    } catch (error: any) {
      logger.error('<createTaiCustomer> Error creating TAI customer', { error, params });

      if (
        'response' in error &&
        error?.response?.data?.[0].includes('Organization') &&
        error?.response?.data?.[0].includes('was not found.')
      ) {
        const organizationId = error?.response?.data?.[0].match(
          /Organization (.+?) was not found./,
        )?.[1];
        logger.warn('<createTaiCustomer> organizationId from error', { organizationId });
        if (organizationId) return { organizationId: Number(organizationId) };
      }
      return { error: 'Error creating TAI customer' };
    }
  };
  const createTaiCustomerWithInternalApi = async (params: {
    name: string;
    phone?: string;
    mobile?: string;
  }): Promise<{ organizationId: number } | { error: string }> => {
    try {
      const body = {
        invoiceAddress: { address: { country: 1 }, companyName: params.name },
        address: { country: 1 },
        enabled: 1,
        parentId: process.env.NEXT_PRIVATE_TAI_ADMIN_PARENT_COMPANY_ID,
        defaultFreightClass: 'Class0',
        billToSameAsPhysical: true,
        name: params.name,
        alertEmail: null,
        phone: params.phone,
        mobile: params.mobile,
      };
      const response = await taiPrivateApiMiddleware('post', `api/customer`, body);

      return {
        organizationId: response.data,
      };
    } catch (error: any) {
      logger.error('<createTaiCustomer> Error creating TAI customer', { error, params });

      if (
        'response' in error &&
        error?.response?.data?.[0].includes('Organization') &&
        error?.response?.data?.[0].includes('was not found.')
      ) {
        const organizationId = error?.response?.data?.[0].match(
          /Organization (.+?) was not found./,
        )?.[1];
        logger.warn('<createTaiCustomer> organizationId from error', { organizationId });
        if (organizationId) return { organizationId: Number(organizationId) };
      }
      return { error: 'Error creating TAI customer' };
    }
  };
  const createTaiShipment = async (body: any): Promise<any> => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Shipping/v2/Shipments`,
        body,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
          },
          timeout: 120_000,
        },
      );

      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <createTaiShipment> Error creating TAI shipment`,
        { error: JSON.stringify(error), body: JSON.stringify(body) },
      );
      throw error;
    }
  };
  const updateShipmentReferenceNumbers = async ({
    shipmentId,
    shipmentReferenceNumbers,
  }: {
    shipmentReferenceNumbers: ShipmentReferenceNumbers[];
    shipmentId: number;
  }): Promise<ShipmentReferenceNumbers[]> => {
    try {
      const response = await axios.put(
        `${
          process.env.NEXT_AUTH_TAI_API_URL
        }/PublicApi/Shipping/v2/ShipmentReferenceNumbers?${buildQueryParams({
          shipmentId,
        })}`,
        shipmentReferenceNumbers,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
          },
        },
      );

      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <updateShipmentReferenceNumbers> ${shipmentId}; body - ${JSON.stringify(
          shipmentReferenceNumbers,
        )}; error`,
        error,
      );
      return [];
    }
  };

  const updateTaiStaffAccount = async (body): Promise<CreateTaiStaffAccountResponse> => {
    try {
      const response = await axios.put(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Staff/v2/Customer`,
        body,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <updateTaiStaffAccount> Error updating TAI staff account`,
        { error, body },
      );
    }
  };

  const updateShipmentStatusToReady = async (shipmentId: string): Promise<boolean> => {
    try {
      const response = await axios.put(
        `${
          process.env.NEXT_AUTH_TAI_API_URL
        }/publicapi/marketplace/setShipmentStatus/Booked?${buildQueryParams({
          authenticationKey: process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
          shipmentId,
        })}`,
      );
      return response.data;
    } catch (error) {
      logger.error(`${taiPublicApiErrorLogKeyword} - <updateShipmentStatusToReady> Error`, {
        error,
        shipmentId,
      });
    }
  };

  const getTaiShipment = async (
    shipmentId: string | number,
  ): Promise<TaiShipmentResponse | undefined> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Shipping/v2/Shipments/${shipmentId}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiShipment> - Error fetching shipment with ID ${shipmentId}: ${error}`,
      );
      return;
    }
  };
  const getTaiShipmentInvoices = async (shipmentId: number): Promise<TaiInvoice[]> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Accounting/v2/Invoices/Shipment/${shipmentId}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      if (
        error.response &&
        error.response?.data?.[0].includes('Invoice not found for ShipmentId:')
      ) {
        logger.warn(
          `<getTaiShipmentInvoices> - Invoices not found for ShipmentId: ${shipmentId}: ${error.response?.data.toString()}`,
        );
        return [];
      }
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiShipmentInvoices> Error fetching invoices for shipment ID ${shipmentId}: ${error}`,
        {
          error,
        },
      );
      return [];
    }
  };
  const getTaiInvoicePayments = async (
    shipmentId: number,
  ): Promise<TaiInvoicePaymentResponse[]> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Accounting/v2/InvoicePayments/Shipment/${shipmentId}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error: any) {
      if (
        error.response &&
        error.response?.data?.[0].includes('Invoice payments not found for ShipmentId:')
      ) {
        logger.warn(
          `<getTaiInvoicePayments> - Cannot fetching invoice payments for shipment ID ${shipmentId}: ${error.response?.data.toString()}`,
        );
        return [];
      }
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiInvoicePayments> Error fetching invoice payments for shipment ID ${shipmentId}: ${error}`,
        {
          error,
        },
      );
      return [];
    }
  };

  const getTaiShipmentPricingDetails = async (
    shipmentId: number,
  ): Promise<TaiShipmentPricingDetails> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Shipping/v2/pricingdetail/${shipmentId}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiShipmentPricingDetails> - Error fetching pricing details for shipment ID ${shipmentId}: ${error}`,
        error,
      );
      return;
    }
  };
  const getTaiInvoiceByInvoiceId = async (invoiceId: number): Promise<TaiInvoice> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Accounting/v2/Invoices/${invoiceId}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiInvoiceByInvoiceId> - Error fetching invoice with ID ${invoiceId}: ${error}`,
      );
      return;
    }
  };
  const getTaiShipmentActivityLogs = async (
    shipmentId: string,
    startDate: string,
  ): Promise<any> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Shipping/v2/ShipmentActivityLogs/${shipmentId}/${startDate}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiShipmentActivityLogs> - Error fetching activity logs for shipment ID ${shipmentId}: ${error}`,
      );
      return;
    }
  };
  const getTaiShipmentLocationHistory = async (shipmentId: string): Promise<any> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Location/v2/ShipmentLocationHistory/${shipmentId}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiShipmentLocationHistory> - Error fetching location history for shipment ID ${shipmentId}: ${error}`,
      );
      return;
    }
  };
  const insertTaiInvoicePayment = async (
    companyId: number,
    invoiceId: number,
    amountApplied: number,
    checkDate: string,
    transactionId: string,
    paymentType: string,
  ): Promise<any> => {
    try {
      const body = {
        payerOrganizationId: companyId,
        checkDate: new Date(checkDate).toISOString(),
        checkRef: transactionId,
        paymentType,
        lineItems: [
          {
            invoiceId,
            amountApplied,
          },
        ],
      };

      const response = await axios.post(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Accounting/v2/InvoicePayments`,
        body,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <insertTaiInvoicePayment> - Error inserting invoice payment for invoice ID ${invoiceId}: ${error}`,
      );
      return;
    }
  };

  const getTaiAccountingProfiles = async (organizationId: string): Promise<any> => {
    const response = await axios.get(
      `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Customer/v2/AccountingProfiles?organizationId=${organizationId}`,
      {
        headers: {
          'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
        },
      },
    );
    return response.data;
  };
  const getTaiShipmentDocuments = async (shipmentId: number): Promise<any> => {
    const response = await axios.get(
      `${process.env.NEXT_AUTH_TAI_API_URL}/publicapi/shipping/documents/${process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY}/${shipmentId}`,
    );
    return response.data;
  };

  const updateTaiAccountingProfiles = async (body: any): Promise<any> => {
    const response = await axios.put(
      `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Customer/v2/AccountingProfiles`,
      body,
      {
        headers: {
          'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_API_KEY,
        },
      },
    );
    return response.data;
  };

  /**
   * Creates a bill payment in TAI.
   * @param {CreateTaiBillPayment} body - The bill payment details.
   * @returns {Promise<any>} The response data from the TAI API.
   */
  const createTaiBillPayment = async (body: CreateTaiBillPayment): Promise<any> => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Accounting/v2/BillPayments`,
        body,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <createTaiBillPayment> - Error creating bill payment: ${error}`,
      );
      return;
    }
  };

  /**
   * Fetches a bill  from TAI by its associated bill ID.
   * @param {number} billId - The ID of the bill.
   * @returns {Promise<any>} The bill data from the TAI API.
   */
  const getTaiBillById = async (billId: number): Promise<TaiBill> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Accounting/v2/Bills/${billId}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiBillById> - Error fetching bill with ID ${billId}: ${error}`,
      );
      return;
    }
  };
  /**
   * Fetches a bill payments from TAI by its associated bill ID.
   * @param {number} shipmentId - The ID of the shipment.
   * @returns {Promise<TaiBillPayment[]>} The bill payments from the TAI API.
   */
  const getTaiBillPaymentsByShipmentId = async (shipmentId: number): Promise<TaiBillPayment[]> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Accounting/v2/BillPayments/Shipment/${shipmentId}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiBillPaymentsByShipmentId> - Error fetching bill payments for shipment ID ${shipmentId}: ${error}`,
      );
      return;
    }
  };
  /**
   * Fetches a LCP carrier from TAI by its associated carrier master ID.
   * @param {number} id - The carrier master ID.
   * @returns {Promise<any>} The carrier data from the TAI API.
   */
  const getTaiLCPCarrierByCarrierMasterId = async (id: number): Promise<TaiLCPCarrier> => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Carriers/v2/Carriers/Master/${id}`,
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <getTaiLCPCarrierByCarrierMasterId> - Error fetching LCP carrier with Master ID ${id}: ${error}`,
      );
      return;
    }
  };

  /**
   * Get the carrier identifiers to hide from the environment variable
   * @returns {string[]} The carrier identifiers to hide (SCAC)
   **/
  function getCarrierIdentifiersToHide(): string[] {
    if (!process.env.NEXT_PRIVATE_TAI_ADMIN_HIDE_CARRIERS_SCAC) {
      logger.error('Error', 'NEXT_PRIVATE_TAI_ADMIN_HIDE_CARRIERS_SCAC not found');
      return [];
    }
    return process.env.NEXT_PRIVATE_TAI_ADMIN_HIDE_CARRIERS_SCAC.split(',');
  }

  const updateTaiCompany = async (updateTaiCompanyBody: UpdateTaiCompanyBody) => {
    const { taiPrivateApiMiddleware } = taiApiHelpers();

    const response = await taiPrivateApiMiddleware('put', `api/customer`, updateTaiCompanyBody, {
      onErrorFallback: async ({ error }) => {
        logger.warn('<updateTaiCompany> update request failed, verifying company state', error);

        const taiCompany: {
          data: TaiEditCustomerResponse;
        } = await taiPrivateApiMiddleware(
          'get',
          `/api/customer/edit/${updateTaiCompanyBody.organizationId}`,
          {},
          { retryCount: 2, retryDelayMs: 1000 },
        );

        if (taiCompany instanceof Error) {
          throw new Error('An error occurred while updating the company info in the TAI');
        }

        return taiCompany;
      },
    });

    if (response instanceof Error) {
      throw new Error('An error occurred while updating the company info in the TAI');
    }
  };

  const removeTaiInvoicePayment = async (paymentId: number): Promise<any> => {
    return taiPrivateApiMiddleware('delete', `/api/invoicePaymentHistory/${paymentId}`, {});
  };

  const syncTaiBill = async (body: { billId: number; transactionId: string }): Promise<any> => {
    try {
      const response = await axios.put(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Accounting/v2/Bills/Sync`,
        { ...body, status: 'Complete' },
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <syncTaiBill> Error syncing bill with ID ${body.billId}: ${error}`,
      );
      return;
    }
  };

  const syncTaiBillPayment = async (body: {
    billPaymentId: number;
    transactionId: string;
  }): Promise<any> => {
    try {
      const response = await axios.put(
        `${process.env.NEXT_AUTH_TAI_API_URL}/PublicApi/Accounting/v2/BillPayments/Sync`,
        { ...body, status: 'Complete' },
        {
          headers: {
            'x-api-key': process.env.NEXT_PRIVATE_AUTH_TAI_SOTERIA_API_KEY,
          },
        },
      );
      return response.data;
    } catch (error) {
      logger.error(
        `${taiPublicApiErrorLogKeyword} - <syncTaiBillPayment> Error syncing bill payment with ID ${body.billPaymentId}: ${error}`,
      );
      return;
    }
  };

  return {
    getTaiAuthCookie,
    updateCustomerStatus,
    createCustomerAndStuffInTaiWithLambda,
    getQuoteRateFromTai,
    getTerminalInfoFromTai,
    taiPrivateApiMiddleware,
    getTaiCustomer,
    createTaiStaffAccount,
    updateTaiStaffAccount,
    createTaiShipment,
    getTaiShipment,
    getTaiInvoiceByInvoiceId,
    getTaiShipmentInvoices,
    getTaiInvoicePayments,
    getTaiShipmentActivityLogs,
    getTaiShipmentLocationHistory,
    updateShipmentStatusToReady,
    insertTaiInvoicePayment,
    getTaiAccountingProfiles,
    updateTaiAccountingProfiles,
    getTaiShipmentDocuments,
    getCarrierIdentifiersToHide,
    updateTaiCompany,
    removeTaiInvoicePayment,
    updateShipmentReferenceNumbers,
    getTaiShipmentPricingDetails,
    createTaiCustomer,
    createTaiCustomerWithInternalApi,
    createTaiBillPayment,
    getTaiBillById,
    getTaiLCPCarrierByCarrierMasterId,
    syncTaiBill,
    syncTaiBillPayment,
    getTaiBillPaymentsByShipmentId,
  };
};
