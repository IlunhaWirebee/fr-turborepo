import { ZohoEnrichedFrom, ZohoTAIEnum } from '@/@types/zoho';
import { getUserByAuth0Id, updateUserByAuth0Id } from '@/lib/api-helpers/users';
import { logger } from '@/lib/services/logsApiProvider';
import {
  createAccountAndContactInZoho,
  createZohoContact,
  getZohoAccountByAccountName,
  getZohoContactByEmail,
  updateZohoAccount,
  updateZohoContact,
} from '@/lib/api-helpers/zoho/helpers';

export const createZohoAccountsOnLogin = async ({ auth0UserId }: { auth0UserId: string }) => {
  const user = await getUserByAuth0Id(auth0UserId);
  if (!user) {
    return;
  }
  if (user?.zohoAccountId && user?.zohoContactId && user?.zohoEnrichedFrom) {
    logger.info(
      `<createZohoAccountsOnLogin> Zoho account and contact already exist for auth0UserId - ${auth0UserId}`,
      {
        user: JSON.stringify(user),
      },
    );
    return;
  }

  if (!user?.email) {
    logger.error(
      `<createZohoAccountsOnLogin> User does not have an email. auth0UserId - ${auth0UserId}`,
      {
        user: JSON.stringify(user),
      },
    );
    return;
  }
  const zohoContact = await getZohoContactByEmail(user.email);

  // If Zoho contact exists, update user with Zoho account and contact ids
  if (zohoContact) {
    logger.info(
      `<createZohoAccountsOnLogin> Zoho contact already exists for email - ${user.email}`,
      {
        zohoContact: JSON.stringify(zohoContact),
      },
    );
    const zohoAccount = zohoContact.Account_Name?.id;

    await updateUserByAuth0Id({
      auth0UserId,
      userData: {
        zohoAccountId: zohoAccount,
        zohoContactId: zohoContact.id,
        zohoEnrichedFrom: ZohoEnrichedFrom.Login,
      },
    });
    await Promise.all([
      updateZohoContact({
        contactId: zohoContact.id,
        values: {
          TAI: ZohoTAIEnum.Synced,
          TAI_Sync_message: 'Successful',
          TAI_Staff_Id: parseInt(user?.staffId),
        },
      }),
      updateZohoAccount({
        accountId: zohoAccount,
        values: {
          TAI_Customer_Id: parseInt(user?.customerId),
        },
      }),
    ]);
    logger.info(
      `<createZohoAccountsOnLogin> Updated user with Zoho account and contact ids for email - ${user.email}`,
      {
        zohoContact: JSON.stringify(zohoContact),
      },
    );
    return;
  }

  if (!user.companyName || !user.firstName || !user.lastName) {
    logger.error(
      `<createZohoAccountsOnLogin> User does not have required fields. auth0UserId - ${auth0UserId}`,
      {
        user: JSON.stringify(user),
      },
    );
    return;
  }
  const zohoAccount = await getZohoAccountByAccountName(user.companyName);

  if (zohoAccount) {
    logger.info(
      `<createZohoAccountsOnLogin> Zoho account already exists for email - ${user.email}`,
      {
        zohoAccount: JSON.stringify(zohoAccount),
      },
    );
    const zohoContact = await createZohoContact({
      First_Name: user.firstName,
      Last_Name: user.lastName,
      Email: user.email,
      Phone: user.mobileNumber as string,
      Fax: user.officeNumber as string,
      Account_Name: zohoAccount.Account_Name,
      TAI: ZohoTAIEnum.Synced,
      TAI_Sync_message: 'Successful',
      TAI_Staff_Id: parseInt(user?.staffId),
      Record_Origin: 'Sign in',
    });
    await updateUserByAuth0Id({
      auth0UserId,
      userData: {
        zohoAccountId: zohoAccount.id,
        zohoContactId: zohoContact?.details.id,
        zohoEnrichedFrom: ZohoEnrichedFrom.Login,
      },
    });
    logger.info(
      `<createZohoAccountsOnLogin> Updated user with Zoho account id for email - ${user.email}`,
      {
        zohoAccount: JSON.stringify(zohoAccount),
      },
    );
    return;
  }

  const zohoIds = await createAccountAndContactInZoho({
    companyName: user.companyName,
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.mobileNumber as string,
    email: user.email,
    officeNumber: user.officeNumber as string,
    recordOrigin: ZohoEnrichedFrom.Login,
  });
  if (!zohoIds) {
    logger.error(
      `<createZohoAccountsOnLogin> Failed to create Zoho account and contact for email - ${user.email}`,
      {
        user: JSON.stringify(user),
      },
    );
    return;
  }

  await Promise.all([
    updateZohoContact({
      contactId: zohoIds.zohoContactId as string,
      values: {
        TAI: ZohoTAIEnum.Synced,
        TAI_Sync_message: 'Successful',
        TAI_Staff_Id: parseInt(user?.staffId),
      },
    }),
    updateZohoAccount({
      accountId: zohoIds.zohoAccountId,
      values: {
        TAI_Customer_Id: parseInt(user?.customerId),
      },
    }),
    updateUserByAuth0Id({
      auth0UserId,
      userData: {
        zohoAccountId: zohoIds.zohoAccountId,
        zohoContactId: zohoIds.zohoContactId,
        zohoEnrichedFrom: ZohoEnrichedFrom.Login,
      },
    }),
  ]);
};
