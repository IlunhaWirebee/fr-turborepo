import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/lib/services/logsApiProvider';
import {
  getHubspotClient,
  getHubspotContactCompanyInfo,
  getRawBody,
  hubspotWebhookGuard,
  isTaiProcess,
  notifyHubspotContactErrorAction,
  updateHubspotContactAction,
} from '@/lib/hubspotApiHelpers';
import {
  HubspotContactCompanyDataType,
  HubspotPropertyValueEnum,
  HubspotWebhookDataType,
} from '@/@types/hubspot';
import { authHelpers } from '@/lib/authHelpers';
import { generatePassword, preparePhoneToTAIApi } from '@/lib/helpers';
import { confirmEmailHelpers } from '@/lib/confirmEmailHelpers';
import { sendEmailHelpers } from '@/lib/sendEmail/sendEmailHelpers';
import { createUserRecord } from '@/lib/api-helpers/users';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async (req: NextApiRequest, res: NextApiResponse<any>) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed', success: false });
  }

  try {
    const { headers } = req;
    const { getAuth0Token } = authHelpers();

    const rawBody = await getRawBody(req);

    const data = JSON.parse(rawBody.toString('utf8'));

    logger.info('Hubspot webhook body', { data: JSON.stringify(data) });

    const passedSignature = headers['x-hubspot-signature'];

    if (!passedSignature) {
      return res.status(401).json({ error: 'Webhook signature was not provided', success: false });
    }

    const tokenResponse = await getAuth0Token();

    const { access_token } = tokenResponse.data;

    const isValidSignature = await hubspotWebhookGuard(
      rawBody.toString(),
      passedSignature as string,
    );

    if (!isValidSignature) {
      return res.status(401).json({ error: 'Invalid signature', success: false });
    }

    data.filter(isTaiProcess).forEach((payload) => hubspotWebhookHandler(payload, access_token));

    return res.status(200).json({
      success: true,
    });
  } catch (error: any) {
    logger.error('Hubspot webhook error', { error });
    return res.status(500).json({ error: 'An error occurred', success: false });
  }
};

async function hubspotWebhookHandler(
  data: HubspotWebhookDataType,
  accessToken: string,
): Promise<void> {
  const contactId = String(data.objectId);

  if (await isAlreadySynced(contactId, accessToken)) {
    return;
  }

  const contactCompanyInfo: HubspotContactCompanyDataType = await getHubspotContactCompanyInfo(
    contactId,
  );

  if (await isEmptyFilledInfo(contactCompanyInfo, contactId)) {
    return;
  }
  if (contactCompanyInfo.company.id) {
    const isCompanyAlreadyExist = await isUserExistWithHubspotCompanyId(
      contactCompanyInfo.company.id,
      accessToken,
    );

    if (isCompanyAlreadyExist) {
      logger.warn(`Multiple users found for companyId: ${contactCompanyInfo.company.id}`);
      const hubspotClient = getHubspotClient();

      await notifyHubspotContactErrorAction(
        contactId,
        'TAI sync does not support more then 1 contact in the company',
        hubspotClient,
      );
      return;
    }
  }
  await createUserFromHubspotContact(contactCompanyInfo, contactId, accessToken);
}

async function isAlreadySynced(contactId: string, accessToken: string): Promise<boolean> {
  const { getAuth0UsersByHubspotContactId } = authHelpers();

  const { data } = await getAuth0UsersByHubspotContactId(contactId, accessToken);

  if (!data?.length) {
    return false;
  }

  if (data.length && data[0].user_metadata.staffId) {
    logger.warn(`Multiple users found for contactId: ${contactId}`);
    const hubspotClient = getHubspotClient();

    await updateHubspotContactAction({
      contactId,
      properties: {
        tai: HubspotPropertyValueEnum.Synced,
      },
      hubspotClient,
    });
    return true;
  }

  return false;
}
async function isEmptyFilledInfo(
  contactCompanyInfo: HubspotContactCompanyDataType,
  contactId: string,
) {
  const emptyField = [
    [`${contactCompanyInfo.contact.firstName}${contactCompanyInfo.contact.lastName}`, 'user name'],
    [contactCompanyInfo.company.name, 'company name'],
    [contactCompanyInfo.company.phone, 'company phone'],
    [contactCompanyInfo.contact.phone, 'contact phone'],
    [contactCompanyInfo.contact.email, 'contact email'],
  ].find(([value]) => !value);

  if (emptyField) {
    logger.warn(`Required field: '${emptyField[1]}'`);

    const hubspotClient = getHubspotClient();

    await notifyHubspotContactErrorAction(
      contactId,
      `Required field: '${emptyField[1]}'`,
      hubspotClient,
    );
    return true;
  }

  return false;
}
async function isUserExistWithHubspotCompanyId(
  contactId: string,
  accessToken: string,
): Promise<boolean> {
  const { getAuth0UsersByCompanyId } = authHelpers();

  const { data } = await getAuth0UsersByCompanyId(contactId, accessToken);

  return Boolean(data.length);
}

async function createUserFromHubspotContact(
  contactCompanyInfo: HubspotContactCompanyDataType,
  contactId: string,
  accessToken: string,
) {
  const { createUserInAuth0, setCustomerAndStaffIdsToAuth0User, activateUserVerifiedStatus } =
    authHelpers();
  const { createAccountsInTai, setDefaultOptionsToCustomer } = confirmEmailHelpers();
  const { sendStaffedCustomerEmailVerification } = sendEmailHelpers();

  const generatedPassword = generatePassword();

  const body = {
    email: contactCompanyInfo.contact.email,
    password: generatedPassword,
    user_metadata: {
      firstName: contactCompanyInfo.contact.firstName,
      lastName: contactCompanyInfo.contact.lastName,
      isAdminUser: 'true',
      isMainUser: 'true',
      hubspotContactId: contactId,
      hubspotCompanyId: contactCompanyInfo.company.id,
      companyName: contactCompanyInfo.company.name,
    },
  };

  const user = await createUserInAuth0(body, accessToken);

  const createTaiAccountsBody = {
    companyName: contactCompanyInfo.company.name,
    contactName: `${contactCompanyInfo.contact.firstName} ${contactCompanyInfo.contact.lastName}`,
    email: contactCompanyInfo.contact.email,
    phone: preparePhoneToTAIApi(contactCompanyInfo.contact.phone),
    password: generatedPassword,
    hubspotContactId: contactId,
    hubspotCompanyId: contactCompanyInfo.company.id || '',
  };

  logger.info('hubspot sync createAccountsInTai', { createTaiAccountsBody });

  const taiAccountIds = await createAccountsInTai(createTaiAccountsBody);

  if (!taiAccountIds.companyId || !taiAccountIds.staffId) {
    return;
  }

  const taiCustomerId = taiAccountIds.companyId.toString();
  const taiStaffId = taiAccountIds.staffId.toString();

  await Promise.all([
    createUserRecord({ userData: user, password: generatedPassword }),
    setCustomerAndStaffIdsToAuth0User(user, taiCustomerId, taiStaffId, accessToken),
    activateUserVerifiedStatus(user, accessToken),
    setDefaultOptionsToCustomer(taiCustomerId),
    sendStaffedCustomerEmailVerification(
      contactCompanyInfo.contact.email,
      generatedPassword,
      `${process.env.NEXT_PUBLIC_API_ENDPOINT_URL}/login`,
    ),
  ]);
}
