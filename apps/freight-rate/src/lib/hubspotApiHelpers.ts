import {
  CreateHubspotContactPayload,
  HSFieldName,
  HubspotAssociationCategoryEnum,
  HubspotContactCompanyDataType,
  HubspotDealDataType,
  HubspotDealStageMapperType,
  HubspotDealTypeEnum,
  HubspotPropertiesEnum,
  HubspotPropertyValueEnum,
  HubspotShipmentTotalsPropertiesEnum,
  HubspotUpdateDealDataType,
  HubspotWebhookDataType,
  IHSSubmissionsForm,
  InitHubspotCompanyBody,
} from '@/@types/hubspot';
import { TaiShipmentResponse } from '@/@types/TAI';
import { FIRST_PICKUP, LAST_DROP } from '@/constants/dashboard';
import { getFirstUserByCompanyId } from '@/lib/apiUsersHelpers';
import { logger } from '@/lib/services/logsApiProvider';
import {
  getShipmentsCountByCompanyId,
  updateShipmentHubspotDealId,
} from '@/lib/api-helpers/shipments';
import { delay } from '@/lib/utils';
import { Shipment, User } from '@/server/db/schema';
import { AssociationTypes } from '@hubspot/api-client';
import { Client as HubspotClient } from '@hubspot/api-client/lib/src/client';
import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import { getCompanyShipmentTotalsByCompanyId } from '@/lib/api-helpers/companyShipmentsTotalsByStatus';
import { format } from 'date-fns';

export const getHubspotClient = (withBasePath?: boolean) => {
  const accessToken = process.env.NEXT_PRIVATE_HUBSPOT_ACCESS_TOKEN;
  const basePath = process.env.NEXT_PRIVATE_HUBSPOT_API_FORM_URL;

  if (!accessToken || !basePath) {
    throw new Error(
      'Hubspot configuration is missing in environment variables for creating hubsport client',
    );
  }
  if (!withBasePath) {
    return new HubspotClient({ accessToken });
  }

  return new HubspotClient({ accessToken, basePath });
};

export async function createHubspotContact({
  contactCompanyInfo: { contact, company },
  hubspotUtk,
}: CreateHubspotContactPayload): Promise<{ contactId: string }> {
  await SubmitFormAction({
    fields: [
      {
        name: HSFieldName.email,
        value: contact.email,
      },
    ],
    ...(hubspotUtk ? { context: { hutk: hubspotUtk } } : {}),
  });

  const hubspotClient = getHubspotClient();

  logger.info(`Retrieving hubspot contact id for email: ${contact.email} ...`);

  const contactId = await retrieveHubspotContactIdByEmail(contact.email, hubspotClient);

  logger.info(`Retrieved hubspot contact id for email: ${contact.email}`);

  if (!contactId) {
    logger.error(`Existing contact not found with email: ${contact.email}`);
    return { contactId: '' };
  } else {
    await updateHubspotContactAction({
      contactId,
      properties: {
        [HubspotPropertiesEnum.FIRST_NAME]: contact.firstName,
        [HubspotPropertiesEnum.LAST_NAME]: contact.lastName,
        [HubspotPropertiesEnum.EMAIL]: contact.email,
        [HubspotPropertiesEnum.PHONE]: contact.phone,
        [HubspotPropertiesEnum.BUSINESS]: company.business || '',
      },
      hubspotClient,
    });
  }

  logger.info(
    `Created hubspot contact for ${JSON.stringify({ contact, company })}, contact id: ${contactId}`,
  );

  return { contactId };
}
function formatName(name: string): string {
  return name.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
}

export async function SubmitFormAction(data: IHSSubmissionsForm): Promise<void> {
  const portalId = process.env.NEXT_PRIVATE_HUBSPOT_PORTAL_ID;
  const formGuid = process.env.NEXT_PRIVATE_HUBSPOT_FORM_GUID;

  if (!portalId || !formGuid) {
    throw new Error(
      'Hubspot configuration is missing in environment variables: portalId or formGuid',
    );
  }

  const hubspotClient = getHubspotClient(true);

  await hubspotClient.apiRequest({
    method: 'POST',
    path: `/submissions/v3/integration/submit/${portalId}/${formGuid}`,
    body: data,
  });
}
export const getHubspotConfigFromEnv = () => {
  const accessToken = process.env.NEXT_PRIVATE_HUBSPOT_ACCESS_TOKEN;
  const apiFormUrl = process.env.NEXT_PRIVATE_HUBSPOT_API_FORM_URL;

  if (!accessToken || !apiFormUrl) {
    throw new Error('Hubspot configuration is missing in environment variables');
  }

  return { accessToken, apiFormUrl };
};

async function retrieveHubspotContactIdByEmail(
  email: string,
  hubspotClient: any,
): Promise<string | undefined> {
  let i = 50;

  while (i > 0) {
    await delay(600);

    const contactId = await getHubspotContactIdByEmailSelect(email, hubspotClient);
    if (contactId) {
      return contactId;
    }
    i--;
  }
  logger.info(`Failed to retrieve hubspot contact id for email: ${email}; retries: ${i}`);
  return undefined;
}

async function getHubspotContactIdByEmailSelect(
  email: string,
  hubspotClient: HubspotClient,
): Promise<string | undefined> {
  try {
    const response = await hubspotClient.crm.contacts.searchApi.doSearch({
      filterGroups: [
        {
          filters: [{ propertyName: HubspotPropertiesEnum.EMAIL, operator: 'EQ', value: email }],
        },
      ],
      sorts: [],
      properties: [],
      limit: 1,
      after: 0,
    });

    return response.results[0]?.id;
  } catch (e: any) {
    e.message === 'HTTP request failed'
      ? logger.error(JSON.stringify(e.response, null, 2))
      : logger.error(e);
    throw e;
  }
}
export async function updateHubspotContactAction({
  contactId,
  properties,
  hubspotClient,
}: {
  contactId: string;
  properties: Record<string, string>;
  hubspotClient: HubspotClient;
}): Promise<void> {
  await hubspotClient.crm.contacts.basicApi.update(contactId, {
    properties,
  });
}
export async function updateHubspotCompanyAction({
  companyId,
  properties,
  hubspotClient,
}: {
  companyId: string;
  properties: Record<string, string>;
  hubspotClient: HubspotClient;
}): Promise<void> {
  await hubspotClient.crm.companies.basicApi.update(companyId, {
    properties,
  });
}

export async function createHubspotCompanyForContact({
  contactId,
  companyName,
  phone,
  business,
}: InitHubspotCompanyBody): Promise<{
  hubspotCompanyId: string;
  associatedCompanyName?: string | null;
}> {
  const hubspotClient = getHubspotClient();

  logger.info(`Retrieving hubspot company associated for contact id: ${contactId} ...`);
  const associatedCompanyId = await retrieveHubspotContactAssociatedCompanyId(
    contactId,
    hubspotClient,
  );
  logger.info(
    `Retrieved hubspot company associated for contact id: ${contactId}. AssociatedCompanyId = ${associatedCompanyId} `,
  );

  if (associatedCompanyId) {
    logger.info(
      `Found hubspot company associated for contact id ${contactId}, company id: ${associatedCompanyId}`,
    );

    const associatedCompanyName = await getHubspotCompanyNameByIdSelect(
      associatedCompanyId,
      hubspotClient,
    );

    return { hubspotCompanyId: associatedCompanyId, associatedCompanyName };
  }
  const companyId = await createHubspotCompanyAction(
    companyName,
    contactId,
    phone,
    business,
    hubspotClient,
  );

  logger.info(
    `Created hubspot company for ${JSON.stringify({
      companyName,
      contactId,
    })}, company id: ${companyId}`,
  );

  return { hubspotCompanyId: companyId };
}
async function createHubspotCompanyAction(
  name: string,
  contactId: string,
  phone: string,
  business: string,
  hubspotClient: HubspotClient,
): Promise<string> {
  const associations: any[] = [];

  if (contactId) {
    associations.push({
      to: {
        id: contactId,
      },
      types: [
        {
          associationCategory: HubspotAssociationCategoryEnum.HUBSPOT_DEFINED,
          associationTypeId:
            HubspotAssociationCategoryEnum.PRIMARY_CONTACT_TO_CONTACT_ASSOCIATION_TYPE_ID,
        },
      ],
    });
  }

  try {
    const response = await hubspotClient.crm.companies.basicApi.create({
      properties: { name, phone, business },
      associations,
    });

    return response.id;
  } catch (e: any) {
    e.message === 'HTTP request failed'
      ? logger.error(JSON.stringify(e.response, null, 2))
      : logger.error(e);
    throw e;
  }
}

async function retrieveHubspotContactAssociatedCompanyId(
  contactId: string,
  hubspotClient: HubspotClient,
): Promise<string | undefined> {
  let i = 5;

  while (i > 0) {
    await delay(500);

    const associatedCompanyId = await getHubspotContactAssociatedCompanyByIdSelect(
      contactId,
      hubspotClient,
    );
    if (associatedCompanyId) {
      return associatedCompanyId;
    }
    i--;
  }

  return undefined;
}

async function getHubspotContactAssociatedCompanyByIdSelect(
  id: string,
  hubspotClient: HubspotClient,
): Promise<string | null> {
  try {
    const response = await hubspotClient.crm.contacts.basicApi.getById(id, ['associatedCompanyId']);

    return response.properties['associatedcompanyid'];
  } catch (e: any) {
    e.message === 'HTTP request failed'
      ? logger.error(JSON.stringify(e.response, null, 2))
      : logger.error(e);
    throw e;
  }
}
async function getHubspotCompanyNameByIdSelect(
  id: string,
  hubspotClient: HubspotClient,
): Promise<string | null> {
  try {
    const response = await hubspotClient.crm.companies.basicApi.getById(id, ['name']);

    return response.properties['name'];
  } catch (e: any) {
    e.message === 'HTTP request failed'
      ? logger.error(JSON.stringify(e.response, null, 2))
      : logger.error(e);
    throw e;
  }
}
export async function notifyHubspotContactErrorAction(
  contactId: string,
  errorMessage: string,
  hubspotClient: HubspotClient,
): Promise<void> {
  await hubspotClient.crm.contacts.basicApi.update(contactId, {
    properties: {
      tai: HubspotPropertyValueEnum.Error,
      tai_sync_message: errorMessage,
    },
  });
}

/**
 * Creates a Hubspot deal for the given shipment and user.
 * @param shipment - The shipment object containing shipment details.
 * @param user - The user object containing user details.
 * @returns A promise that resolves when the deal is created.
 **/
export async function createHubspotDeal({
  shipment,
  user,
}: {
  shipment: TaiShipmentResponse;
  user: User;
}): Promise<void> {
  if (!user.customerId || !user.hubspotCompanyId || !user.hubspotContactId) {
    logger.error(`User ${user.email} does not have required data to create Hubspot deal`);
    return;
  }

  const customerShipmentsCount = await getShipmentsCountByCompanyId(user.customerId);
  const dealType =
    customerShipmentsCount > 1
      ? HubspotDealTypeEnum.ExistingBusiness
      : HubspotDealTypeEnum.NewBusiness;

  const companyId = user.hubspotCompanyId;
  const contactId = user.hubspotContactId;

  const dealName = buildDealName(shipment);

  const hubspotDealId = await createHubspotDealAction({
    name: dealName,
    amount: shipment.totalSell,
    stage: HubspotDealStageMapperType[shipment.status],
    companyId,
    contactId,
    dealType,
  });
  if (!hubspotDealId) {
    return;
  }

  await updateShipmentHubspotDealId(shipment.shipmentId, hubspotDealId);

  logger.info(
    `Created Hubspot deal with id: ${hubspotDealId} for shipment with id: ${shipment.shipmentId}`,
  );
}
export async function updateShipmentHubspotDeal({
  shipment,
  freightRateShipment,
}: {
  shipment: TaiShipmentResponse;
  freightRateShipment: Shipment;
}): Promise<void> {
  try {
    if (!freightRateShipment?.hubspotDealId) {
      const user = await getFirstUserByCompanyId(freightRateShipment.companyId as string);

      if (!user) {
        logger.error(
          `<updateShipmentHubspotDeal> - User ${freightRateShipment.companyId} does not have freight rate user to update Hubspot deal`,
        );
        return;
      }
      await createHubspotDeal({ shipment, user });
      return;
    }
    const dealName = buildDealName(shipment);

    await updateHubspotDealAction({
      name: dealName,
      dealId: freightRateShipment.hubspotDealId,
      amount: shipment.totalSell.toString(),
      stage: HubspotDealStageMapperType[shipment.status],
    });
  } catch (error) {
    logger.error(`<updateShipmentHubspotDeal> error - ${JSON.stringify(error)}`);
  }
}

const buildDealName = (shipment: TaiShipmentResponse): string => {
  const raw = shipment as TaiShipmentResponse;

  const shipmentType = raw.shipmentType ? `${raw.shipmentType}: ` : '';

  const stops = raw.stops ?? [];

  const source = stops.find((s) => s.stopType === FIRST_PICKUP);
  const sourceLine = source ? `${source.city}, ${source.state}` : '';

  const destination = stops.find((s) => s.stopType === LAST_DROP);
  const destinationLine = destination ? `${destination.city}, ${destination.state}` : '';

  const weightTotal = raw.commodities?.[0].weightTotal ?? '';

  const weightUnits = raw.weightUnits ?? '';

  const trailerType = raw.trailerType ? ` ${raw.trailerType}` : '';

  return `${shipmentType}${sourceLine} -> ${destinationLine} ${weightTotal}${weightUnits}${trailerType}, ${shipment.shipmentId}`;
};

async function createHubspotDealAction(data: HubspotDealDataType): Promise<string | null> {
  const { amount, name, stage, companyId, contactId, dealType } = data;
  const hubspotClient = getHubspotClient();

  const properties: { [key: string]: string } = {
    amount: amount.toString(),
    dealname: name,
    dealstage: stage || '',
    dealtype: dealType || '',
  };

  const associations: any[] = [];

  if (companyId) {
    associations.push({
      to: {
        id: companyId,
      },
      types: [
        {
          associationCategory: HubspotAssociationCategoryEnum.HUBSPOT_DEFINED,
          associationTypeId: AssociationTypes.primaryDealToCompany,
        },
      ],
    });
  }

  if (contactId) {
    associations.push({
      to: {
        id: contactId,
      },
      types: [
        {
          associationCategory: HubspotAssociationCategoryEnum.HUBSPOT_DEFINED,
          associationTypeId: AssociationTypes.dealToContact,
        },
      ],
    });
  }

  try {
    const response = await hubspotClient.crm.deals.basicApi.create({
      properties,
      associations,
    });

    return response.id;
  } catch (e: any) {
    e.message === 'HTTP request failed'
      ? logger.error(JSON.stringify(e.response, null, 2))
      : logger.error(e);
    return null;
  }
}
async function updateHubspotDealAction(data: HubspotUpdateDealDataType): Promise<void> {
  const hubspotClient = getHubspotClient();

  const { dealId, name, amount, stage } = data;

  const properties: any = {
    dealname: name,
    amount: amount,
    dealstage: stage,
  };

  try {
    await hubspotClient.crm.deals.basicApi.update(dealId, {
      properties,
    });
  } catch (e: any) {
    e.message === 'HTTP request failed'
      ? logger.error(JSON.stringify(e.response, null, 2))
      : logger.error(e);
  }
}

export async function getHubspotContactCompanyInfo(
  contactId: string,
): Promise<HubspotContactCompanyDataType> {
  const hubspotClient = getHubspotClient();

  const resultContact = await hubspotClient.crm.contacts.basicApi.getById(contactId, [
    'phone',
    'associatedCompanyId',
    'company',
    'email',
    'firstname',
    'lastname',
    'business',
  ]);

  const companyId = resultContact.properties['associatedcompanyid'] || null;

  const resultCompany = companyId
    ? await hubspotClient.crm.companies.basicApi.getById(companyId, ['name', 'phone'])
    : null;

  return {
    contact: {
      firstName: resultContact.properties['firstname'] || '',
      lastName: resultContact.properties['lastname'] || '',
      phone: resultContact.properties['phone'] || '',
      email: resultContact.properties['email'] || '',
      business: resultCompany?.properties['business'] || '',
    },

    company: {
      id: companyId || '',
      name: resultCompany?.properties['name']
        ? resultCompany.properties['name']
        : resultContact.properties['company'] || '',
      phone:
        (resultCompany ? resultCompany.properties['phone'] : resultContact.properties['phone']) ||
        '',
      business: resultCompany?.properties['business'] || '',
    },
  };
}

export async function hubspotWebhookGuard(body: string, passedSignature: string) {
  if (!body) {
    return false;
  }

  const clientSecret = process.env.NEXT_PRIVATE_HUBSPOT_CLIENT_SECRET;

  if (!clientSecret) {
    return false;
  }
  const actualSignature = await hash(clientSecret + body.toString());

  if (passedSignature !== actualSignature) {
    return false;
  }
  return true;
}

export async function hash(value: string): Promise<string> {
  return createHash('sha256').update(value).digest('hex');
}

export async function getRawBody(readable: Readable): Promise<Buffer> {
  const chunks: any[] = [];
  for await (const chunk of readable) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

export const isTaiProcess = (payload: HubspotWebhookDataType): boolean => {
  return (
    payload.propertyName === 'tai' && payload.propertyValue === HubspotPropertyValueEnum.Process
  );
};

export const updateShipmentStatusesTotalsInHubspot = async ({
  companyId,
  hubspotCompanyId,
}: {
  companyId: number;
  hubspotCompanyId: string;
}): Promise<void> => {
  const hubspotClient = getHubspotClient();

  const shipmentTotals = await getCompanyShipmentTotalsByCompanyId(companyId);

  if (!shipmentTotals) {
    logger.error(
      `<updateShipmentStatusesTotalsInHubspot>: No shipment totals found for company ${companyId}`,
    );
    return;
  }

  const properties: Record<string, string> = {
    [HubspotShipmentTotalsPropertiesEnum.totalShipmentsBooked]:
      shipmentTotals.totalBooked.toString() || '0',
    [HubspotShipmentTotalsPropertiesEnum.totalShipmentsDelivered]:
      shipmentTotals.totalDelivered.toString() || '0',
    [HubspotShipmentTotalsPropertiesEnum.totalShipmentsCanceled]:
      shipmentTotals.totalCanceled.toString() || '0',
  };
  if (shipmentTotals.dateOfLastBookedShipment) {
    properties[HubspotShipmentTotalsPropertiesEnum.lastBookedShipmentDate] =
      format(new Date(shipmentTotals.dateOfLastBookedShipment), 'yyyy-MM-dd') || '';
  }

  await updateHubspotCompanyAction({
    companyId: hubspotCompanyId,
    properties,
    hubspotClient,
  });
};
