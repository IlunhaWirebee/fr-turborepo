import { StripePaymentTypes } from '@/@types/Payments';
import Stripe from 'stripe';

export interface CreateCustomerAndStuffBody {
  userName: string;
  companyName: string;
  phone: string;
  officeNumber: string;
  invoicingEmail: string;
}
export interface CreateCustomerAndStuffResponse {
  customerId: string;
  staffId: string;
  error?: string;
}

export interface CreateAndLinkTaiAccountsBody {
  email: string;
  phone: string;
  officeNumber?: string;
  contactName: string;
  companyName: string;
  hubspotCompanyId: string;
  hubspotContactId: string;
  password: string;
  affiliate?: string;
}
export interface InitAccountInWireBeeBody {
  email: string;
  phone: string;
  officeNumber?: string;
  contactName: string;
  companyName: string;
  hubspotUtk: string;
}

export interface Address {
  streetAddress: string;
  streetAddressTwo: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface UpdateTaiOrganizationResponse {
  organizationId: string;
  name: string;
  address: Address;
  billToAddress: Address;
  phone: string;
  mobile: string;
  fax: string;
  enabled: boolean;
  webAddress: string;
  parentIds: string;
  referenceNumber: string;
  notes: string;
  modifiedById: number;
  modifiedByName: string;
  modifiedDate: string;
  createdDate: string;
  organizationType: string;
  accountingProfile: {
    paymentPreference: string;
    creditLimit: number;
    taxNumber: string;
    preferredInvoicingMethod: string;
    statementDeliveryFrequency: string;
    collectionNoticeDeliveryFrequency: string;
    invoicingAutomationMethod: string;
    invoiceDeliveryInstructions: string;
    podRequiredWithInvoice: boolean;
    bolRequiredWithInvoice: boolean;
    includeShipmentOwnerOnInvoice: boolean;
    allowZeroMarginInvoiceAutomation: boolean;
    enablePastDueNotification: boolean;
  };
}
export interface ShippingRequest {
  AuthenticationKey?: string;
  OriginZipCode: string;
  OriginCountry: number;
  DestinationZipCode: string;
  DestinationCountry: number;
  Commodities: Array<{
    HandlingQuantity: number;
    PackagingType: number;
    Length: number;
    Width: number;
    Height: number;
    WeightTotal: number;
    HazardousMaterial?: boolean;
    PiecesTotal: number;
    FreightClass: number;
    NMFC?: string;
    Description: string;
    AdditionalMarkings?: string;
    UNNumber?: string;
    PackingGroup?: number;
  }>;
  WeightUnits: string;
  DimensionUnits: string;
  AccessorialCodes?: string[];
  LegacySupport?: boolean;
  CustomerReferenceNumber: string;
}

export interface ShippingQuote {
  carrierSCAC: string;
  carrierName: string;
  tariffDescription: string;
  transitTime: number;
  serviceLevel: string;
  priceLineHaul: number;
  priceFuelSurcharge: number;
  priceAccessorials: Array<{
    accessorialCode: string;
    accessorialPrice: number;
  }>;
  priceTotal: number;
  pricingInstructions: string;
  usedLiabilityCoverage: number;
  newLiabilityCoverage: number;
  tsaCompliance: string;
  apiQuoteNumber: string;
}

export interface CarrierItem {
  carrierSCAC: string;
  carrierName: string;
  tariffDescription: string;
  transitTime: number;
  serviceLevel: string;
  priceLineHaul: number;
  priceFuelSurcharge: number;
  priceAccessorials: {
    accessorialCode: string;
    accessorialPrice: number;
    name?: string;
  }[];
  priceTotal: number;
  pricingInstructions: string;
  tsaCompliance: string;
  apiQuoteNumber?: string;
  usedLiabilityCoverage?: number;
  newLiabilityCoverage?: number;
}

export interface TerminalInfoRequest {
  scac: string;
  serviceLevel: string;
  originZip: string;
  originCountry: string;
  destinationZip: string;
  destinationCountry: string;
}
export interface GetTaiCookiesResponseType {
  success: boolean;
  error?: string;
  cookie?: string;
}
export interface GetTaiCompanyResponse {
  organizationId: number;
  name: string;
  address: {
    streetAddress: string;
    streetAddressTwo: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  billToAddress: {
    streetAddress: string;
    streetAddressTwo: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  phone: string;
  mobile: string;
  fax: string;
  enabled: boolean;
  webAddress: string;
  parentIds: string;
  referenceNumber: string;
  notes: string;
  modifiedByName: string;
  modifiedDate: string;
  createdDate: string;
  organizationType: string;
  accountingProfile: {
    paymentPreference: string;
    creditLimit: number;
    taxNumber: string;
    preferredInvoicingMethod: string;
    statementDeliveryFrequency: string;
    collectionNoticeDeliveryFrequency: string;
    invoicingAutomationMethod: string;
    invoiceDeliveryInstructions: string;
    podRequiredWithInvoice: boolean;
    bolRequiredWithInvoice: boolean;
    includeShipmentOwnerOnInvoice: boolean;
    allowZeroMarginInvoiceAutomation: boolean;
    enablePastDueNotification: boolean;
  };
}

export interface CreateTaiStaffAccountResponse {
  staffId: number;
  login: string;
  organizationId: number;
  email: string;
  includeInARCollectionNotices: boolean;
  invoiceNotification: boolean;
  shipmentStatusChangeNotification: boolean;
  proofOfDeliveryNotification: boolean;
  shipmentPickedUpStatusChangeNotification: boolean;
  shipmentOutForDeliveryStatusChangeNotification: boolean;
  shipmentDeliveredStatusChangeNotification: boolean;
  defaultShipmentType: string[];
  staffSettings: string[];
  tariffSettings: string[];
  permissions: string[];
  title: string;
  address: {
    streetAddress: string;
    streetAddressTwo: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  contactName: string;
  referenceNumber: string;
  enabled: boolean;
  phone: string;
  mobile: string;
  fax: string;
}
export interface CreateTaiStaffAccountParams {
  organizationId: string | number;
  email: string;
  password: string;
  contactName: string;
  staffId: string;
  phone?: string;
  mobile?: string;
}
export interface CreateTaiCustomerResponse {
  organizationId: number;
  name: string;
  address: {
    country: string;
  };
  billToAddress: {
    country: string;
  };
  phone: string;
  mobile: string;
  enabled: boolean;
  parentIds: string;
  modifiedById: number;
  modifiedDate: string;
  createdDate: string;
  organizationType: string;
  accountingProfile: {
    paymentPreference: string;
    creditLimit: number;
    taxNumber: string;
    preferredInvoicingMethod: string;
    statementDeliveryFrequency: string;
    collectionNoticeDeliveryFrequency: string;
    invoicingAutomationMethod: string;
    invoiceDeliveryInstructions: string;
    podRequiredWithInvoice: boolean;
    bolRequiredWithInvoice: boolean;
    includeShipmentOwnerOnInvoice: boolean;
    allowZeroMarginInvoiceAutomation: boolean;
    enablePastDueNotification: boolean;
    paymentTerms: number;
  };
}

export interface TaiLocationResponse {
  city: string;
  country: number;
  county: string;
  daylightSaving: boolean;
  latitude: number;
  longitude: number;
  state: string;
  zip: string;
}

export interface AddressBook {
  companyName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  lat: number;
  lng: number;
}
export interface ItemCatalogForm {
  id?: number;
  units: string;
  itemDescription: string;
  nmfc: string;
  weight: string;
  quantity: string;
  packaging: string;
  length: number;
  width: number;
  height: number;
  freightClass: string;
  hazardousMaterials: boolean;
  stackable: boolean;
  UNNumber: string;
  packingGroup: string;
}

export interface TaiCreateShipmentResponse {
  shipmentID: number;
  proNumber: string;
  shipperReferenceNumber: string;
  poReference: string;
  shipmentStatus: string;
  billToType: string;
  billToAccountNumber: string;
  billToAddress: {
    companyName: string;
    streetAddress: string;
    streetAddressTwo: string;
    city: string;
    state: string;
    zipCode: string;
    email: string;
    country: string;
    fax: string;
    phone: string;
  };
  priceDetail: {
    carrierSCAC: string;
    carrierName: string;
    tariffDescription: string;
    transitTime: number;
    serviceLevel: string;
    priceLineHaul: number;
    priceFuelSurcharge: number;
    priceAccessorials: [
      {
        accessorialCode: string;
        accessorialPrice: number;
      },
    ];
    priceTotal: number;
    pricingInstructions: string;
    usedLiabilityCoverage: number;
    newLiabilityCoverage: number;
    tsaCompliance: string;
    apiQuoteNumber: string;
  };
  billOfLadingURL: string;
  secondaryBOLNumber: string;
  apiQuoteNumber: string;
}

export interface TaiShipmentResponse {
  shipmentId: number;
  latitude: number | null;
  longitude: number | null;
  lastLocationUpdate: string | null;
  mileage: number;
  customer: {
    name: string;
    referenceNumber: string | null;
    staffID: number;
    staffName: string;
    staffReferenceNumber: string | null;
    salesRepNames: string;
    billToOrganizationId: number;
    officeOrganizationId: number;
    officeName: string;
  };
  payerOrganization: {
    organizationId: number;
    name: string;
    address: {
      streetAddress: string | null;
      streetAddressTwo: string | null;
      city: string | null;
      state: string | null;
      zipCode: string | null;
      country: string;
    };
  };
  totalBuy: number;
  totalSell: number;
  status: string;
  carrierList: {
    carrierMasterId: number;
    name: string;
    scac: string;
    dotNumber: string;
    mcNumber: string;
    trackingURL: string;
    city: string;
    state: string;
    zipCode: string;
    phoneNumber: string;
    tariffName: string;
    transitType: string;
    status: string;
    buy: number;
    sell: number;
  }[];
  attachments: {
    attachmentUrl: string;
    attachmentType: string;
    documentId: number;
  }[];
  shipmentType: string;
  stackable: boolean;
  trailerType: string;
  trailerSize: string;
  weightUnits: string;
  dimensionUnits: string;
  serviceLevel: string;
  importExport: string | null;
  shipmentReferenceNumbers: ShipmentReferenceNumbers[];
  stops: TaiShipmentStop[];
  commodities: ShipmentCommodities[];
  accessorialCodes: {
    code: string;
    name: string;
  }[];
  shipmentAlerts: {
    type: number;
    createdDate: string;
    resolved: boolean;
  }[];
  driverCellPhoneNumber: string | null;
  hazmatEmergencyContactNumber: string | null;
  invoiceId?: number;
}

export interface ShipmentReferenceNumbers {
  referenceType: string;
  value: string;
}

export interface CreateTaiShipmentBody {
  customerReferenceNumber: string;
  shipmentId: number;
  mileage: number;
  tariffDescription?: string;
  allowNewShipmentNotifications: boolean;
  isCommitted: boolean;
  rateShipment: boolean;
  carrierSCAC: string;
  amount: number;
  customerId: string;
  shipmentType: string;
  stackable: boolean;
  trailerType: string;
  trailerSize: string;
  weightUnits: string;
  dimensionUnits: string;
  serviceLevel: string;
  importExport: string;
  shipmentReferenceNumbers: string[];
  stops: TaiShipmentStop[];
  commodities: ShipmentCommodities[];
  accessorialCodes: {
    code: string;
    name: string;
  }[];
  shipmentAlerts: string[];
  driverCellPhoneNumber: string;
  hazmatEmergencyContactNumber: string;
}

interface ShipmentCommodities {
  shipmentCommodityId: number;
  handlingQuantity: number;
  packagingType: string;
  length: number;
  width: number;
  height: number;
  weightTotal: number;
  hazardousMaterial: boolean;
  piecesTotal: number;
  freightClass: string;
  nmfc: string;
  description: string;
  additionalMarkings: string;
  unNumber: string;
  packingGroup: string;
  referenceNumber: string;
  hazmatCustomClassDescription: string;
  hazmatPieceDescription: string;
  harmonizedCode: string;
  hazardClasses: string[];
}
export interface TaiShipmentStop {
  shipmentStopId: number;
  companyName: string;
  streetAddress: string;
  streetAddressTwo: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  contactName: string;
  phone: string;
  email: string;
  instructions: string;
  notes: string;
  airportOrTerminalCode?: string | null;
  estimatedReadyDateTime?: string;
  estimatedCloseDateTime: string;
  appointmentReadyDateTime?: string | null;
  appointmentCloseDateTime?: string | null;
  actualArrivalDateTime?: string | null;
  actualDepartureDateTime?: string | null;
  stopType: string;
  shipmentStopReferenceNumbers?: any[];
}
export interface TaiLocationResponse {
  city: string;
  country: number;
  county: string;
  daylightSaving: boolean;
  latitude: number;
  longitude: number;
  state: string;
  zip: string;
}

export interface TaiAddressBook {
  organizationId: number;
  companyName: string;
  contactName: string;
  address: {
    streetAddress: string;
    streetAddressTwo: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  phone: string;
  email: string;
  locationType: number;
}

export interface TaiItemCatalog {
  organizationId: number;
  customerProductId: number;
  description: string;
  nmfc: string;
  freightClass: string;
  freightClassValue: number;
  freightClassDisplayName: string;
  packageType: number;
  packageTypeDisplayName: string;
  note: string;
  unNumber: string;
  hazmatPieceDescription: string;
  hazardousMaterial: boolean;
  packingGroup: number;
  packingGroupDisplayName: string;
  unitWeight: number;
  length: number;
  width: number;
  height: number;
}
export interface CreateShipmentCarrierRate {
  accessorialsSum: number;
  priceFuelSurcharge: number;
  priceLineHaul: number;
  priceTotal: number;
}

export interface UpdateTaiCompanyBody {
  [key: string]: unknown;
  alertEmail: null;
  phone: string;
  mobile: string;
  fax: string;
  organizationId: string;
  name: string;
  webAddress: string;
  enabled: number;
  parentId: string;
  invoiceAddress: any;
}
export interface CreateShipmentBody {
  shipmentBody: any;
  quoteId: number;
  carrierRate: CreateShipmentCarrierRate;
  paymentIntent: Stripe.PaymentIntent;
  getQuoteRateRequest: any;
  getQuoteRateResponse: any;
  stripePaymentType?: StripePaymentTypes;
  disclaimerId?: number;
  paymentTerms?: string;
  isNetPayment?: boolean;
}

interface TaiAddress {
  streetAddress: string | null;
  streetAddressTwo: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  country: string;
}

interface TaiPayerOrganization {
  organizationId: number;
  name: string;
  address: TaiAddress;
  billToAddress: TaiAddress;
  phone: string;
  mobile: string;
  fax: string;
  webAddress: string;
  parentIds: string;
  referenceNumber: string | null;
  notes: string | null;
  modifiedById: number;
  modifiedByName: string;
  organizationType: string;
  modifiedDate: string;
  createdDate: string;
}

interface TaiVendor {
  vendorId: number;
  name: string;
  vendorType: string;
  remitToAddress: TaiAddress;
  phone: string;
  referenceNumber: string | null;
  modifiedById: number | null;
  modifiedByName: string | null;
  notes: string | null;
  modifiedDate: string;
  isFactoringCompany: boolean | null;
}
export interface TAIWebhookBill {
  billId: number;
  payerOrganization: TaiPayerOrganization;
  vendor: TaiVendor;
  carrierMasterName: string;
  carrierMasterId: number;
  billDate: string;
  billNumber: string;
  billDueDate: string;
  totalAmount: number;
  totalAmountApplied: number;
  paymentStatus: string;
  billType: string;
  pendingUnapprovedBills: boolean;
  externalSync: {
    amount: number | null;
    date: string | null;
    status: string;
    referenceNumber: string | null;
  };
  lineItems: Array<{
    billLineItemId: number;
    account: {
      generalLedgerAccountId: number;
      accountName: string | null;
      accountCode: string;
      accountType: string;
      creditAccount: boolean;
    };
    quantity: number;
    description: string;
    accessorialCode: string | null;
    amount: number;
    externalSync: {
      amount: number | null;
      date: string | null;
      status: string;
      referenceNumber: string | null;
    };
  }>;
  paymentLineItems: any[];
  shipmentId: number;
}

export interface TaiBill {
  billId: number;
  payerOrganization: TaiPayerOrganization;
  vendor: TaiVendor;
  carrierMasterName: string;
  carrierMasterId: number;
  billDate: string;
  billNumber: string;
  billDueDate: string;
  totalAmount: number;
  totalAmountApplied: number;
  paymentStatus: string;
  billType: string;
  pendingUnapprovedBills: boolean;
  externalSync: {
    amount: number;
    date: string;
    status: string;
    referenceNumber?: string;
  };
  lineItems: Array<{
    billLineItemId: number;
    account: {
      generalLedgerAccountId: number;
      accountCode: string;
      accountType: string;
      creditAccount: boolean;
    };
    quantity: number;
    description: string;
    accessorialCode?: string;
    amount: number;
    externalSync: {
      amount: number;
      date: string;
      status: string;
      referenceNumber?: string;
    };
  }>;
  paymentLineItems: Array<{
    billPaymentLineItemId: number;
    billId: number;
    billNumber: string;
    shipmentId: number;
    amountApplied: number;
  }>;
  shipmentId: number;
}

export enum TaiBillPaymentVendorTypes {
  Carrier = 'Carrier',
  Organization = 'Organization',
  Staff = 'Staff',
}

export enum TaiBillPaymentCheckTypes {
  Cash = 'Cash',
  Check = 'Check',
  CreditCard = 'CreditCard',
  ACH = 'ACH',
  Other = 'Other',
  EFS = 'EFS',
  HaulPay = 'HaulPay',
}

export interface CreateTaiBillPayment {
  vendorType: TaiBillPaymentVendorTypes;
  lineItems: Array<{
    billId: number;
    amountApplied: number;
  }>;
  vendorId: number;
  generalLedgerAccountId?: number;
  checkDate: string;
  checkRef?: string;
  checkMemo?: string;
  checkType: TaiBillPaymentCheckTypes;
}

export interface TaiLCPCarrier {
  acceptCreditCard: boolean;
  masterCarrierId: number;
  lspCarrierId: number;
  carrierMasterInfo: {
    address: {
      streetAddress: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    brokerAuthority: string;
    carrierName: string;
    commonAuthority: string;
    contractAuthority: string;
    dotNumber: string;
    dotStatus: string;
    drivers: number;
    fax: string;
    intrastate: boolean;
    mailingAddress: {
      streetAddress: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    mailingPhone: string;
    mailingFax: string;
    motorCarrierNumber: string;
    outOfService: boolean;
    phone: string;
    powerUnits: number;
    rating: string;
    scac: string;
    trackingUrl: string;
    tsaCompliance: string;
    webUrl: string;
  };
  netTerms: number;
  paymentFrequency: string;
  remitPaymentAddress: {
    companyName: string;
    address: {
      streetAddress: string;
      streetAddressTwo: string;
      city: string;
      zipCode: string;
      country: string;
    };
    phone: string;
    fax: string;
    email: string;
  };
  requires1099: boolean;
  supportedShipmentTypes: string[];
  lspCarrierContacts: any[];
  lspCarrierInsurances: any[];
  lspCarrierSupportedTrailerTypes: any[];
  lspCarrierParameters: any[];
  brokerCarrierLabels: any[];
  status: string;
}

export interface TaiBillPayment {
  billPaymentId: number;
  payerOrganization: TaiPayerOrganization;
  vendor: TaiVendor;
  checkDate: string;
  checkMemo?: string;
  checkType: TaiBillPaymentCheckTypes;
  externalSync?: {
    status: string;
  };
  lineItems: Array<{
    billPaymentLineItemId: number;
    billId: number;
    billNumber: string;
    shipmentId: number;
    amountApplied: number;
  }>;
  billType: string;
}

export interface TaiMarginResponse {
  marginId: number;
  source: string;
  marginType: string;
  amount: number;
  marginCalculationType: number;
  amountFormatted: string;
  otherMarginsExist: boolean;
  accessoryMarginsExist: boolean;
}

export interface TaiEditCustomerAddress {
  streetAddress: string;
  city: string;
  state: string;
  zipCode: string;
  country: number;
}

export interface TaiEditCustomerInvoiceAddress {
  streetAddress: string;
  streetAddressTwo: string;
  city: string;
  state: string;
  zipCode: string;
  country: number;
}

export interface TaiEditCustomerInvoiceContact {
  contactInformationId: number;
  contactName: string;
  address: TaiEditCustomerInvoiceAddress;
  email: string;
}

export interface TaiEditCustomerResponse {
  organizationId: number;
  accountingOrganizationId: number;
  name: string;
  parentId: number;
  parentName: string;
  parentIsCustomer: boolean;
  enabled: number;
  defaultFreightClass: string;
  address: TaiEditCustomerAddress;
  invoiceAddress: TaiEditCustomerInvoiceContact;
  organizationDefaultShipmentStatuses: [];
  dimensionsRequired: boolean;
  nmfcRequired: boolean;
  autoCalculateClass: boolean;
  autoOpenAccessorials: boolean;
  autoOpenInsurance: boolean;
  parentIds: string;
}
