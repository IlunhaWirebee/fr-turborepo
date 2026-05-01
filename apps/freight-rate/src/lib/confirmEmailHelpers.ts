import { authHelpers } from '@/lib/authHelpers';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { itemCatalog, quoteItems, rateQuotes } from '@/server/db/schema';
import { db } from '@/server/db';
import { Auth0_UserProfileType } from '@/@types/main';
import { logger } from '@/lib/services/logsApiProvider';
import {
  getHubspotClient,
  notifyHubspotContactErrorAction,
  updateHubspotCompanyAction,
  updateHubspotContactAction,
} from '@/lib/hubspotApiHelpers';
import { HubspotPropertyValueEnum } from '@/@types/hubspot';
import { updateZohoAccount, updateZohoContact } from '@/lib/api-helpers/zoho/helpers';
import { ZohoTAIEnum } from '@/@types/zoho';
import { TaiMarginResponse } from '@/@types/TAI';

interface CreateTaiAccountsBody {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  password: string;
  hubspotContactId: string;
  hubspotCompanyId: string;
  officeNumber?: string;
  affiliate?: string;
  zohoContactId?: string;
  zohoAccountId?: string;
}
interface CreateAccountsInTaiResponse {
  companyId?: number;
  staffId?: number;
  error?: string;
}

export const confirmEmailHelpers = () => {
  function getDataFromDecryptedString(inputString: string) {
    // Regular expression to match email and password values
    const emailRegex = /email=([^&]+)/;
    const lifetimeTokenRegex = /lifetimeToken=([^&]+)/;
    const zohoContactIdRegex = /zohoContactId=([^&]+)/;
    const zohoAccountIdRegex = /zohoAccountId=([^&]+)/;

    // Extract email and password values
    const emailMatch = inputString.match(emailRegex);
    const lifetimeTokenMatch = inputString.match(lifetimeTokenRegex);
    const zohoContactIdMatch = inputString.match(zohoContactIdRegex);
    const zohoAccountIdMatch = inputString.match(zohoAccountIdRegex);

    // Check if matches were found
    const email = emailMatch ? emailMatch[1] : '';
    const lifetimeToken = lifetimeTokenMatch ? lifetimeTokenMatch[1] : '';
    const zohoContactId = zohoContactIdMatch ? zohoContactIdMatch[1] : '';
    const zohoAccountId = zohoAccountIdMatch ? zohoAccountIdMatch[1] : '';

    return { email, lifetimeToken, zohoContactId, zohoAccountId };
  }

  async function setDefaultOptionsToCustomer(taiCustomerId) {
    const { taiPrivateApiMiddleware } = taiApiHelpers();
    // update customer invoice accounting profile
    const invoiceAccountingProfileData = {
      allowZeroMarginInvoiceAutomation: false,
      billingOrganizationId: process.env.NEXT_PRIVATE_TAI_ADMIN_BILLING_ORG_ID,
      bolRequiredWithInvoice: false,
      collectionNoticeDeliveryFrequency: 0,
      enablePastDueNotification: false,
      includeShipmentOwnerOnInvoice: false,
      invoiceAccountingProfileIntegration: [],
      invoicingAutomationMethod: 2,
      payerOrganizationId: taiCustomerId,
      paymentPreference: 0,
      paymentTerms: 0,
      podRequiredWithInvoice: false,
      preferredInvoicingMethod: 2,
      statementDeliveryFrequency: 0,
    };
    await taiPrivateApiMiddleware(
      'put',
      '/api/invoiceAccountingProfile',
      invoiceAccountingProfileData,
    );

    // update customer default shipment status
    const defaultShipmentStatusData = {
      organizationId: taiCustomerId,
      shipmentDefaultId: 114951,
      shipmentStatus: 'Committed',
      shipmentType: 'LTL',
    };

    await taiPrivateApiMiddleware(
      'post',
      '/api/organizationdefaultshipmentstatus',
      defaultShipmentStatusData,
    );
  }

  async function saveQuoteItemIfItExist(
    savedQuoteItem: any,
    companyId: string,
    staffId: string,
    auth0UserData: Auth0_UserProfileType,
    auth0ApiAccessToken: string,
  ): Promise<void> {
    const { updateAuth0UserData } = authHelpers();
    if (!savedQuoteItem) {
      return;
    }
    const {
      shipmentType,
      originZip,
      originCity,
      originState,
      destinationZip,
      destinationCity,
      destinationState,
      origin,
      destination,
      originPositionsLatitude,
      originPositionsLongitude,
      destinationPositionsLatitude,
      destinationPositionsLongitude,
      originCountry,
      destinationCountry,
      distance,
      units,
      stackable,
      originAccessorials,
      destinationAccessorials,
      originAccessorialBusinesDockAndForkliftSelected,
      destinationAccessorialBusinesDockAndForkliftSelected,
      originAccessorialsType,
      destinationAccessorialsType,
      pickUpDate,
      mawbNumber,
      loadReleaseNumber,
      hawbNumber,
      lastFreeDay,
    } = savedQuoteItem;
    const airportData =
      originAccessorialsType === '68'
        ? { mawbNumber, loadReleaseNumber, hawbNumber, lastFreeDay }
        : {};

    const { insertId } = await db.insert(quoteItems).values({
      auth0UserId: auth0UserData.user_id,
      shipmentType,
      originZip,
      originCity,
      originState,
      destinationZip,
      destinationCity,
      destinationState,
      origin,
      destination,
      originPositionsLatitude,
      originPositionsLongitude,
      destinationPositionsLatitude,
      destinationPositionsLongitude,
      originCountry,
      destinationCountry,
      distance,
      units,
      stackable,
      originAccessorials,
      destinationAccessorials,
      originAccessorialBusinesDockAndForkliftSelected,
      destinationAccessorialBusinesDockAndForkliftSelected,
      originAccessorialsType,
      destinationAccessorialsType,
      pickUpDate,
      createdAt: new Date(savedQuoteItem.createdAt),
      companyId,
      staffId,
      ...airportData,
    });
    if (!insertId) {
      throw new Error('Error while creating quote');
    }

    const {
      carrierSCAC,
      carrierName,
      tariffDescription,
      transitTime,
      serviceLevel,
      priceLineHaul,
      priceFuelSurcharge,
      priceAccessorials,
      priceTotal,
      pricingInstructions,
      usedLiabilityCoverage,
      newLiabilityCoverage,
      tsaCompliance,
      apiQuoteNumber,
    } = savedQuoteItem;

    const itemCatalogValues = savedQuoteItem.lineItems.map((item: any) => {
      return {
        ...item,
        quoteTableId: insertId,
        auth0UserId: auth0UserData.user_id,
        companyId,
        staffId,
        quoteLineItem: true,
        packaging: item.packaging.includes('120') ? '120' : item.packaging,
      };
    });

    const quoteParams = {
      pickUpDate,
      quoteId: insertId,
      origin: `${originCity}, ${originState}, ${originZip}`,
      originZip,
      originCity,
      originState,
      destination: `${destinationCity}, ${destinationState}, ${destinationZip}`,
      destinationZip,
      destinationCity,
      destinationState,
    };
    const quoteRedirectUrl = `${
      process.env.NEXT_PUBLIC_API_ENDPOINT_URL
    }/get-a-quote?${new URLSearchParams(quoteParams).toString()}`;

    const metadata = {
      ...auth0UserData.user_metadata,
      redirectAfterFirstLoginUrl: quoteRedirectUrl,
    };

    await Promise.all([
      db.insert(itemCatalog).values(itemCatalogValues),
      db.insert(rateQuotes).values({
        companyId,
        staffId,
        auth0UserId: auth0UserData.user_id,
        carrierSCAC,
        carrierName,
        tariffDescription,
        transitTime,
        serviceLevel,
        priceLineHaul,
        priceFuelSurcharge,
        priceAccessorials,
        priceTotal,
        pricingInstructions,
        usedLiabilityCoverage,
        newLiabilityCoverage,
        tsaCompliance,
        apiQuoteNumber,
        quoteTableId: Number(insertId),
      }),
      updateAuth0UserData(
        auth0UserData.user_id,
        {
          user_metadata: metadata,
        },
        auth0ApiAccessToken,
      ),
    ]);
  }

  async function createAccountsInTai(
    createTaiAccountsBody: CreateTaiAccountsBody,
  ): Promise<CreateAccountsInTaiResponse> {
    const { hubspotContactId, hubspotCompanyId } = createTaiAccountsBody;
    const hubspotClient = getHubspotClient();
    const taiCompanyStaffResponse = await createCompanyAndStaffInTai(createTaiAccountsBody);
    if (taiCompanyStaffResponse?.error) {
      await notifyHubspotContactErrorAction(
        hubspotContactId,
        taiCompanyStaffResponse.error,
        hubspotClient,
      );
      logger.info(
        `Sending company/staff creating error to hubspot (hubspot contact id = ${hubspotContactId}): error = ${taiCompanyStaffResponse.error}`,
      );
      if (createTaiAccountsBody.zohoContactId && createTaiAccountsBody.zohoAccountId) {
        updateZohoContact({
          contactId: createTaiAccountsBody.zohoContactId,
          values: {
            TAI: ZohoTAIEnum.Error,
            TAI_Sync_message: taiCompanyStaffResponse.error,
          },
        });
      }
      throw new Error(taiCompanyStaffResponse.error);
    }
    await Promise.all([
      updateHubspotContactAction({
        contactId: hubspotContactId,
        properties: {
          tai: HubspotPropertyValueEnum.Synced,
          tai_sync_message: 'Successful',
          tai_staff_id: taiCompanyStaffResponse.staffId.toString(),
        },
        hubspotClient,
      }),
      updateHubspotCompanyAction({
        companyId: hubspotCompanyId,
        properties: {
          tai_customer_id: taiCompanyStaffResponse.companyId.toString(),
        },
        hubspotClient,
      }),
    ]).catch((error) => {
      logger.error(`Error updating Hubspot contact and company: ${error.message}`, {
        hubspotContactId,
        hubspotCompanyId,
        taiCompanyStaffResponse,
      });
    });

    logger.info(`Sending to hubspot to update contact id: ${hubspotContactId}`);
    if (createTaiAccountsBody.zohoContactId && createTaiAccountsBody.zohoAccountId) {
      Promise.all([
        updateZohoContact({
          contactId: createTaiAccountsBody.zohoContactId,
          values: {
            TAI: ZohoTAIEnum.Synced,
            TAI_Sync_message: 'Successful',
            TAI_Staff_Id: taiCompanyStaffResponse.staffId,
          },
        }),
        updateZohoAccount({
          accountId: createTaiAccountsBody.zohoAccountId,
          values: {
            TAI_Customer_Id: taiCompanyStaffResponse.companyId,
          },
        }),
      ]).catch((error) => {
        logger.error(`Error updating Zoho contact and account: ${error.message}`, {
          zohoContactId: createTaiAccountsBody.zohoContactId,
          zohoAccountId: createTaiAccountsBody.zohoAccountId,
          taiCompanyStaffResponse,
        });
      });
    }
    return taiCompanyStaffResponse;
  }
  async function createCompanyAndStaffInTai(
    createTaiAccountsBody: CreateTaiAccountsBody,
  ): Promise<CreateAccountsInTaiResponse> {
    const { createTaiCustomerWithInternalApi, createTaiStaffAccount, updateTaiCompany } =
      taiApiHelpers();

    const { companyName, officeNumber, phone, email, password, contactName } =
      createTaiAccountsBody;
    try {
      const credentials = getCredentialsForTaiApi(createTaiAccountsBody.affiliate);
      logger.info(`Get affiliate credentials: for user with email ${email}`);
      const companyResponse = await createTaiCustomerWithInternalApi({
        name: companyName,
        phone: officeNumber,
        mobile: phone,
      });

      if ('error' in companyResponse) {
        logger.error(
          `Creating company failed for ${companyName} with email ${email}: ${companyResponse.error}`,
        );
        return { error: `Creating company failed for ${companyName} with email ${email}` };
      }

      if (!companyResponse?.organizationId) {
        logger.error(`Creating staff failed for company ${companyName} - with email ${email}`);
        return { error: `Creating company failed for ${companyName} with email ${email}` };
      }
      logger.info(`Created company ${companyName} with email ${email}`);

      const companyId = companyResponse.organizationId;

      const [staffIdResponse] = await Promise.allSettled([
        createTaiStaffAccount(
          {
            organizationId: companyId,
            email,
            password,
            contactName: `${contactName} Admin`,
            staffId: '',
            phone: officeNumber,
            mobile: phone,
          },
          credentials?.authToken,
        ),
        updateCompanyMargin({
          affiliate: createTaiAccountsBody.affiliate,
          email,
          customerId: companyId,
        }),
        updateTaiCompany({
          alertEmail: null,
          phone: officeNumber,
          mobile: phone,
          organizationId: companyId.toString(),
          name: companyName,
          enabled: 1,
          parentId: process.env.NEXT_PRIVATE_TAI_ADMIN_PARENT_COMPANY_ID || '',
          invoiceAddress: { address: { country: 1 }, companyName, email },
          webAddress: '',
          fax: '',
        }),
      ]);

      if (staffIdResponse.status !== 'fulfilled') {
        logger.error(
          `Creating staff failed for company ${companyName} - with email ${email}: ${staffIdResponse.reason}`,
        );
        return {
          error: `Creating staff failed for ${companyName} : ${companyId} with email ${email}`,
        };
      }

      logger.info(`Created staff for company ${companyName} - ${companyId} with email ${email}`);
      return {
        companyId,
        staffId: Number(staffIdResponse.value.staffId),
      };
    } catch (error: any) {
      logger.error('Error for create tai customer: ', error);
      return {
        error: `Creating company and staff failed for ${companyName} - with email ${email}`,
      };
    }
  }

  async function updateCompanyMargin({ affiliate, email, customerId }) {
    const parentMarginId = process.env.NEXT_PRIVATE_TAI_MAIN_MARGIN_ID;
    const parentMarginName = process.env.NEXT_PRIVATE_TAI_MAIN_MARGIN_NAME;

    const { taiPrivateApiMiddleware } = taiApiHelpers();

    const credentials = getCredentialsForTaiApi(affiliate);

    logger.info(
      `Get affiliate credentials: ${JSON.stringify(credentials)} for user with email ${email}`,
    );

    const marginResponse = await taiPrivateApiMiddleware(
      'get',
      `/api/margins/parentMargin/${parentMarginId}`,
      credentials,
      {
        retryCount: 2,
        retryDelayMs: 1000,
      },
    );

    const validFrom = new Date();
    const validToDate = new Date();
    validToDate.setFullYear(validToDate.getFullYear() + 10);
    console.log(validToDate);

    const createMarginBody = {
      appliesToOrganizationId: customerId,
      tariffLinkId: null,
      validFromDate: validFrom.toISOString(),
      validToDate: validToDate.toISOString(),
      active: true,
      marginType: 0,
      marginDetails: marginResponse.data.marginDetails,
      marginId: null,
      officeName: null,
      tariffName: null,
      tariffOwnerName: null,
      customerName: null,
      priority: null,
      name: parentMarginName,
      parentTemplateId: parentMarginId,
    };

    await taiPrivateApiMiddleware('post', `/api/margins/`, createMarginBody, credentials, {
      onErrorFallback: async ({ error }) => {
        logger.error(
          `Error creating margin for company id ${customerId} with email ${email}: ${error?.message}`,
        );
        const customerMargins: { data: TaiMarginResponse[] } = await taiPrivateApiMiddleware(
          'get',
          `/api/margins/organization/${customerId}`,
          credentials,
          { retryCount: 2, retryDelayMs: 1000 },
        );
        if (customerMargins.data.length) {
          return;
        }
        await taiPrivateApiMiddleware('post', `/api/margins/`, createMarginBody, credentials);
      },
    });
  }

  function getCredentialsForTaiApi(affiliateId?: string) {
    if (!affiliateId || !process.env.NEXT_PRIVATE_TAI_AFFILIATES) {
      return null;
    }
    const affiliateConfigs = JSON.parse(process.env.NEXT_PRIVATE_TAI_AFFILIATES);

    return {
      username: affiliateConfigs[affiliateId][0],
      password: affiliateConfigs[affiliateId][1],
      authToken: affiliateConfigs[affiliateId][2],
    };
  }
  return {
    getDataFromDecryptedString,
    setDefaultOptionsToCustomer,
    saveQuoteItemIfItExist,
    createAccountsInTai,
  };
};
