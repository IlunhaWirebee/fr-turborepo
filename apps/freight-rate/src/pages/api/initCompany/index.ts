import { HubspotContactCompanyDataType, InitHubspotCompanyBody } from '@/@types/hubspot';
import { createUserWithZoho } from '@/lib/api-helpers/signUp';
import { authHelpers } from '@/lib/authHelpers';
import { findHubspotCookie } from '@/lib/helpers';
import { createHubspotCompanyForContact, createHubspotContact } from '@/lib/hubspotApiHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import { taiApiHelpers } from '@/lib/taiApiHelpers';
import { NextApiRequest, NextApiResponse } from 'next';

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }
  const { getAuth0Token, getUsersByQuery, getAuth0UsersByEmail } = authHelpers();
  const { taiPrivateApiMiddleware } = taiApiHelpers();

  const { companyName, email, phone, firstName, lastName, officeNumber, business } = req.body;

  try {
    const contactCompanyInfo: HubspotContactCompanyDataType = {
      contact: {
        email,
        phone,
        firstName,
        lastName,
        business,
      },
      company: {
        name: companyName,
        phone: officeNumber,
        business,
      },
    };

    logger.info('Init company', { contactCompanyInfo });

    // Check if the email exists in the database
    const [tokenResponse, taiStaffResponse] = await Promise.all([
      getAuth0Token(),
      taiPrivateApiMiddleware('get', `/api/brokerstaff/checkloginavailability?login=${email}`, {}),
    ]);

    const { access_token } = tokenResponse.data;

    const userEmailsResponse = await getAuth0UsersByEmail(email, access_token);

    if (!taiStaffResponse.data || userEmailsResponse.data.length > 0) {
      return res.status(200).json({
        error: `User with email ${email} exists in the database`,
        success: false,
        associatedCompanyName: null,
        admin: null,
        hubspotCompanyId: null,
        hubspotContactId: null,
      });
    }

    const hubspotContactResponse = await createHubspotContact({
      contactCompanyInfo,
      hubspotUtk: (findHubspotCookie(req.headers.cookie) as string) || '',
    });

    if (!hubspotContactResponse.contactId) {
      logger.error(`Failed to create account with this email ${email}`);
      return res.status(200).json({
        error: `Failed to create account with this email ${email}`,
        success: false,
        associatedCompanyName: null,
        admin: null,
        hubspotCompanyId: null,
        hubspotContactId: null,
      });
    }

    const initBody: InitHubspotCompanyBody = {
      companyName,
      contactId: hubspotContactResponse.contactId,
      phone,
      business,
    };

    logger.info('createHubspotCompanyForContact', { initBody });

    const { hubspotCompanyId, associatedCompanyName } = await createHubspotCompanyForContact(
      initBody,
    );

    const companyUsers = await getUsersByQuery(
      `user_metadata.hubspotCompanyId:"${hubspotCompanyId}"`,
      access_token,
    );

    createUserWithZoho({
      companyName: associatedCompanyName || companyName,
      email,
      mobileNumber: phone,
      officeNumber,
      firstName,
      lastName,
      hubspotCompanyId,
      hubspotContactId: hubspotContactResponse.contactId,
    });

    if (companyUsers.length) {
      const admin = companyUsers.find((user) => user.user_metadata.isAdminUser === 'true');
      logger.info(`Company ${associatedCompanyName} already exists`, { admin, hubspotCompanyId });
      return res.status(200).json({
        success: false,
        associatedCompanyName,
        admin,
        hubspotCompanyId,
        hubspotContactId: hubspotContactResponse.contactId,
      });
    }
    logger.info(`Company ${associatedCompanyName} initialized successfully `, {
      associatedCompanyName,
      admin: null,
      hubspotCompanyId,
      hubspotContactId: hubspotContactResponse.contactId,
    });

    return res.status(200).json({
      success: true,
      associatedCompanyName,
      admin: null,
      hubspotCompanyId,
      hubspotContactId: hubspotContactResponse.contactId,
    });
  } catch (error: any) {
    logger.error('Init Hubspot contact/company error', error);
    res.status(500).json({ error: 'An error occurred', success: false });
  }
};
