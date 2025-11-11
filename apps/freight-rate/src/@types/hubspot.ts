export interface InitContactAndCompanyInHubspotPayload {
  companyName: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  officeNumber?: string;
  business?: string;
}

export type HubspotContactData = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  business: string;
};

export type HubspotCompanyData = {
  id?: string;
  name: string;
  phone?: string;
  business: string;
};

export interface HubspotContactCompanyDataType {
  contact: HubspotContactData;
  company: HubspotCompanyData;
}
export interface CreateHubspotContactPayload {
  contactCompanyInfo: HubspotContactCompanyDataType;
  hubspotUtk: string;
}
export enum HubspotPropertiesEnum {
  LIFECYCLE_STAGE = 'lifecyclestage',
  FIRST_NAME = 'firstname',
  LAST_NAME = 'lastname',
  EMAIL = 'email',
  PHONE = 'phone',
  BUSINESS = 'business',
}
export enum HubspotLifecycleStageEnum {
  CUSTOMER = 'customer',
  OPPORTUNITY = 'opportunity',
  LEAD = 'lead',
  SUBSCRIBER = 'subscriber',
}
export enum HubspotAssociationCategoryEnum {
  HUBSPOT_DEFINED = 'HUBSPOT_DEFINED',
  PRIMARY_CONTACT_TO_CONTACT_ASSOCIATION_TYPE_ID = 2,
}

export enum HubspotPropertyValueEnum {
  Process = 'Process',
  Synced = 'Synced',
  Error = 'Error',
}

export interface InitHubspotCompanyBody {
  companyName: string;
  contactId: string;
  phone: string;
  business: string;
}
export enum HubspotDealTypeEnum {
  NewBusiness = 'newbusiness',
  ExistingBusiness = 'existingbusiness',
}
export enum ThirdPartyStatusesEnum {
  Quoted = 'Quoted',
  Booked = 'Booked',
  Ready = 'Ready',
  Sent = 'Sent',
  Dispatched = 'Dispatched',
  'In Transit' = 'In Transit',
  'Out for Delivery' = 'Out for Delivery',
  Delivered = 'Delivered',
  Complete = 'Complete',
  Canceled = 'Canceled',
}

export enum HubspotShipmentTotalsPropertiesEnum {
  totalShipmentsBooked = 'total_shipments_booked',
  totalShipmentsDelivered = 'total_shipments_delivered',
  totalShipmentsCanceled = 'total_shipments_canceled',
  lastBookedShipmentDate = 'last_booked_shipment_date',
}

export const HubspotDealStageMapperType = {
  [ThirdPartyStatusesEnum.Quoted]: process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_QUOTED,
  [ThirdPartyStatusesEnum.Booked]: process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_BOOKED,
  [ThirdPartyStatusesEnum.Ready]: process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_READY,
  [ThirdPartyStatusesEnum.Sent]: process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_SENT,
  [ThirdPartyStatusesEnum.Dispatched]: process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_DISPATCHED,
  [ThirdPartyStatusesEnum['In Transit']]: process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_IN_TRANSIT,
  [ThirdPartyStatusesEnum['Out for Delivery']]:
    process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_OUT_FOR_DELIVERY,
  [ThirdPartyStatusesEnum.Delivered]: process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_DELIVERED,
  [ThirdPartyStatusesEnum.Complete]: process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_COMPLETE,
  [ThirdPartyStatusesEnum.Canceled]: process.env.NEXT_PRIVATE_HUBSPOT_DEAL_STATUS_CANCELED,
};

export type HubspotDealDataType = {
  amount: number;
  name: string;
  stage?: string;
  contactId?: string;
  companyId?: string;
  dealType?: string;
};
export type HubspotUpdateDealDataType = {
  name: string;
  dealId: string;
  amount?: string;
  stage?: string;
};

export enum HSFieldName {
  email = 'email',
}

export interface IHSField {
  name: HSFieldName;
  value: string;
}

export interface IHSSubmissionsForm {
  fields: IHSField[];
  context?: {
    hutk: string;
  };
}
export type HubspotWebhookDataType = {
  objectId: number;
  appId: number;
  propertyName: string;
  propertyValue: HubspotPropertyValueEnum;
};
