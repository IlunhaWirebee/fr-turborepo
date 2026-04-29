import {
  CreateZohoContactAndAccount,
  CreateZohoRecordResponse,
  ZohoAccount,
  ZohoAccountResponse,
  ZohoContact,
  ZohoContactResponse,
  ZohoConvertLeadToContactResponse,
  ZohoEnrichedFrom,
  ZohoLeadResponse,
} from '@/@types/zoho';
import { logger } from '@/lib/services/logsApiProvider';
import { getZohoAccessToken, ZOHO_API_URL } from '@/lib/api-helpers/zoho/getZohoAccessToken';
import axios from 'axios';

/**
 * Creates a new Zoho contact.
 *
 * @param contact The contact to create.
 * @returns The response from the Zoho API or undefined in case of error.
 */
export const createZohoContact = async (
  contact: ZohoContact,
): Promise<CreateZohoRecordResponse | undefined> => {
  const zohoAccessToken = await getZohoAccessToken();
  try {
    const { data } = await axios.post(
      `${ZOHO_API_URL}/crm/v7/Contacts`,
      {
        data: [contact],
      },
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${zohoAccessToken}`,
        },
      },
    );
    return data.data[0];
  } catch (error) {
    logger.error('Error creating Zoho contact', error);
    return;
  }
};

/**
 * Creates a new Zoho account.
 *
 * @param account The account to create.
 * @returns The response from the Zoho API.
 */
export const createZohoAccount = async (
  account: ZohoAccount,
): Promise<CreateZohoRecordResponse | undefined> => {
  const zohoAccessToken = await getZohoAccessToken();
  try {
    const { data } = await axios.post(
      `${ZOHO_API_URL}/crm/v7/Accounts`,
      {
        data: [account],
      },
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${zohoAccessToken}`,
        },
      },
    );
    return data.data[0];
  } catch (error) {
    logger.error('Error creating Zoho account', error);
    return;
  }
};

/**
 * Updates a Zoho contact.
 *
 * @param contactId The ID of the contact to update.
 * @param values The values to update.
 * @returns The response from the Zoho API or undefined in case of error.
 *
 **/
export const updateZohoContact = async ({
  contactId,
  values,
}: {
  contactId: string;
  values: Partial<ZohoContact>;
}): Promise<CreateZohoRecordResponse | undefined> => {
  const zohoAccessToken = await getZohoAccessToken();
  try {
    const { data } = await axios.put(
      `${ZOHO_API_URL}/crm/v7/Contacts/${contactId}`,
      {
        data: [values],
      },
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${zohoAccessToken}`,
        },
      },
    );

    logger.info(`<updateZohoContact> updated Zoho contact with contactId - ${contactId}`, {
      response: JSON.stringify(data),
      payload: JSON.stringify(values),
    });

    return data.data[0];
  } catch (error) {
    logger.error(
      `<updateZohoContact> error updating Zoho contact with contactId - ${contactId}`,
      JSON.stringify(error),
    );
    return;
  }
};

/**
 * Updates a Zoho account.
 *
 * @param accountId The ID of the account to update.
 * @param values The values to update.
 * @returns The response from the Zoho API or undefined in case of error.
 *
 **/
export const updateZohoAccount = async ({
  accountId,
  values,
}: {
  accountId: string;
  values: Partial<ZohoAccount>;
}): Promise<CreateZohoRecordResponse | undefined> => {
  const zohoAccessToken = await getZohoAccessToken();
  try {
    const { data } = await axios.put(
      `${ZOHO_API_URL}/crm/v7/Accounts/${accountId}`,
      {
        data: [values],
      },
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${zohoAccessToken}`,
        },
      },
    );

    logger.info(`<updateZohoAccount> updated Zoho account with accountId - ${accountId}`, {
      response: JSON.stringify(data),
      payload: JSON.stringify(values),
    });

    return data?.data?.[0];
  } catch (error) {
    logger.error(
      `<updateZohoAccount> error updating Zoho account with accountId - ${accountId}`,
      JSON.stringify(error),
    );
    return;
  }
};

/**
 * Creates a new Zoho account and contact.
 * If the lead already exists, it will convert the lead into a contact.
 *
 * @param userData The data to create the account and contact.
 * @returns The Zoho account and contact IDs.
 */
export const createAccountAndContactInZoho = async (
  userData: CreateZohoContactAndAccount,
): Promise<{ zohoAccountId: string | undefined; zohoContactId: string | undefined }> => {
  logger.info(`<createAccountAndContactInZoho> for ${userData.companyName}. userData`, {
    userData: JSON.stringify(userData),
  });

  const Record_Origin = userData.recordOrigin === ZohoEnrichedFrom.Login ? 'Sign in' : 'Sign up';

  const zohoAccount = await createZohoAccount({
    Account_Name: userData.companyName,
    Phone: userData.phone,
    Email: userData.email,
    Fax: userData?.officeNumber,
  });

  if (!zohoAccount) {
    logger.error(
      `<createAccountAndContactInZoho> for ${userData.companyName}. Error creating account`,
    );
    return { zohoAccountId: undefined, zohoContactId: undefined };
  }
  logger.info(`<createAccountAndContactInZoho> for ${userData.companyName}. zohoAccount `, {
    zohoAccount: JSON.stringify(zohoAccount),
  });

  const existingZohoLead = await getZohoLeadByEmail(userData.email);

  if (!existingZohoLead) {
    const zohoContact = await createZohoContact({
      First_Name: userData.firstName,
      Last_Name: userData.lastName,
      Account_Name: userData.companyName,
      Phone: userData.phone,
      Email: userData.email,
      Fax: userData?.officeNumber,
      Record_Origin,
    });
    logger.info(`<createAccountAndContactInZoho> for ${userData.companyName}. zohoContact `, {
      zohoContact: JSON.stringify(zohoContact),
    });
    return { zohoAccountId: zohoAccount?.details.id, zohoContactId: zohoContact?.details.id };
  }

  logger.info(
    `<createAccountAndContactInZoho> for ${userData.companyName}. Zoho lead already exists. Zoho lead id - ${existingZohoLead.id}`,
  );

  await enrichLeadWithZohoAccountName(existingZohoLead.id, userData.companyName);

  const zohoContact = await convertZohoLeadIntoContact({
    leadId: existingZohoLead.id,
    accountId: zohoAccount.details.id,
  });
  logger.info(`<createAccountAndContactInZoho> for ${userData.companyName}. zohoContact `, {
    zohoContact: JSON.stringify(zohoContact),
  });
  if (zohoContact?.details.Contacts.id) {
    await updateZohoContact({
      contactId: zohoContact?.details.Contacts.id,
      values: {
        First_Name: userData.firstName,
        Last_Name: userData.lastName,
        Phone: userData.phone,
        Fax: userData?.officeNumber,
        Record_Origin,
        Owner: process.env.NEXT_PRIVATE_ZOHO_CONTACT_OWNER_ID || '',
      },
    });
  }
  return {
    zohoAccountId: zohoAccount?.details.id,
    zohoContactId: zohoContact?.details.Contacts.id,
  };
};

/**
 * Get Zoho lead by email
 * @param email
 * @returns Zoho lead
 **/
export const getZohoLeadByEmail = async (email: string): Promise<ZohoLeadResponse | undefined> => {
  const zohoAccessToken = await getZohoAccessToken();
  try {
    const { data } = await axios.get(`${ZOHO_API_URL}/crm/v7/Leads/search?email=${email}`, {
      headers: {
        Authorization: `Zoho-oauthtoken ${zohoAccessToken}`,
      },
    });
    if (data?.data?.length) {
      logger.info(`<getZohoLeadByEmail> fetched Zoho lead by email - ${email}`, {
        response: data.data[0],
      });
      return data.data[0];
    }
    logger.info(`<getZohoLeadByEmail> fetched Zoho lead by email - ${email}. Lead not found`);
    return;
  } catch (error) {
    logger.error(`<getZohoLeadByEmail> error getting Zoho lead by email - ${email}`, error);
    return;
  }
};

/**
 * Get Zoho lead by email
 * @param email
 * @returns Zoho lead
 **/
export const getZohoContactByEmail = async (
  email: string,
): Promise<ZohoContactResponse | undefined> => {
  const zohoAccessToken = await getZohoAccessToken();
  try {
    const { data } = await axios.get(`${ZOHO_API_URL}/crm/v7/Contacts/search?email=${email}`, {
      headers: {
        Authorization: `Zoho-oauthtoken ${zohoAccessToken}`,
      },
    });
    if (data?.data?.length) {
      logger.info(`<getZohoContactByEmail> fetched Zoho lead by email - ${email}`, {
        response: data.data[0],
      });

      return data.data[0];
    }
    logger.info(`<getZohoContactByEmail> fetched Zoho lead by email - ${email}. Contact not found`);
    return;
  } catch (error) {
    logger.error(`<getZohoContactByEmail> error getting Zoho lead by email - ${email}`, error);
    return;
  }
};

/**
 * Convert Zoho lead into contact
 * @param leadId
 * @param accountId
 * @returns Zoho contact
 * */

export const convertZohoLeadIntoContact = async ({
  leadId,
  accountId,
}: {
  leadId: string;
  accountId: string;
}): Promise<ZohoConvertLeadToContactResponse | undefined> => {
  const zohoAccessToken = await getZohoAccessToken();
  try {
    const { data } = await axios.post(
      `${ZOHO_API_URL}/crm/v7/Leads/${leadId}/actions/convert`,
      {
        data: [
          {
            Accounts: {
              id: accountId,
            },
          },
        ],
      },
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${zohoAccessToken}`,
        },
      },
    );
    logger.info(
      `<convertZohoLeadIntoContact> converted Zoho lead into contact with leadId - ${leadId}`,
      {
        response: data.data[0],
      },
    );
    return data.data[0];
  } catch (error) {
    logger.error(
      `<convertZohoLeadIntoContact> error converting Zoho lead into contact with leadId - ${leadId}`,
      error,
    );
    return;
  }
};

export const enrichLeadWithZohoAccountName = async (
  leadId: string,
  accountName: string,
): Promise<CreateZohoRecordResponse | undefined> => {
  const zohoAccessToken = await getZohoAccessToken();
  try {
    const { data } = await axios.put(
      `${ZOHO_API_URL}/crm/v7/Leads/${leadId}`,
      {
        data: [
          {
            Company: accountName,
          },
        ],
      },
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${zohoAccessToken}`,
        },
      },
    );
    logger.info(
      `<enrichLeadWithZohoAccountName> enriched Zoho lead with account name - ${accountName}`,
      {
        response: data.data[0],
      },
    );
    return data.data[0];
  } catch (error) {
    logger.error(
      `<enrichLeadWithZohoAccountName> error enriching Zoho lead with account name - ${accountName}`,
      error,
    );
    return;
  }
};

/**
 * Get Zoho Account by Account Name
 * @param accountName string
 * @returns Zoho lead
 **/
export const getZohoAccountByAccountName = async (
  accountName: string,
): Promise<ZohoAccountResponse | undefined> => {
  const zohoAccessToken = await getZohoAccessToken();
  try {
    const { data } = await axios.get(
      `${ZOHO_API_URL}/crm/v7/Accounts/search?criteria=Account_Name:equals:${accountName}`,
      {
        headers: {
          Authorization: `Zoho-oauthtoken ${zohoAccessToken}`,
        },
      },
    );
    if (data?.data?.length) {
      logger.info(
        `<getZohoAccountByAccountName> fetched Zoho account by Account_Name - ${accountName}`,
        {
          response: data.data[0],
        },
      );

      return data.data[0];
    }
    logger.info(
      `<getZohoAccountByAccountName> fetched Zoho account by Account_Name - ${accountName}. Account not found`,
    );
    return;
  } catch (error) {
    logger.error(
      `<getZohoAccountByAccountName> error getting Zoho account by Account_Name - ${accountName}`,
      error,
    );
    return;
  }
};
