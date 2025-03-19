import { ZohoEnrichedFrom } from '@/@types/zoho';
import { createUnverifiedUser } from '@/lib/api-helpers/users';
import { logger } from '@/lib/services/logsApiProvider';
import { createAccountAndContactInZoho } from '@/lib/api-helpers/zoho/helpers';

interface CreateUserWithZoho {
  companyName: string;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  officeNumber: string;
  email: string;
  hubspotCompanyId: string;
  hubspotContactId: string;
}

/**
 * Create a user in Zoho and create an unverified user in the database.
 * @param companyName The company name.
 * @param firstName The first name.
 * @param lastName The last name.
 * @param mobileNumber The mobile number.
 * @param officeNumber The office number.
 * @param email The email.
 * @param hubspotCompanyId The HubSpot company ID.
 * @param hubspotContactId The HubSpot contact ID.
 * @returns A promise that resolves when the user is created.
 **/
export const createUserWithZoho = async ({
  companyName,
  firstName,
  lastName,
  mobileNumber,
  officeNumber,
  email,
  hubspotCompanyId,
  hubspotContactId,
}: CreateUserWithZoho) => {
  logger.info('<createUserWithZoho> params', {
    companyName,
    firstName,
    lastName,
    mobileNumber,
    officeNumber,
    email,
    hubspotCompanyId,
    hubspotContactId,
  });

  const zohoIds = await createAccountAndContactInZoho({
    companyName,
    firstName,
    lastName,
    phone: mobileNumber,
    email,
    officeNumber,
    recordOrigin: ZohoEnrichedFrom.SignUp,
  });

  await createUnverifiedUser({
    companyName,
    firstName,
    lastName,
    mobileNumber,
    officeNumber,
    email,
    hubspotCompanyId,
    hubspotContactId,
    ...zohoIds,
  });
};
