import {
  ExtraCharge,
  ItemCatalog,
  Shipment,
  ShipmentsDocuments,
  ShipmentStops,
  ShipmentTransaction,
} from '@/server/db/schema';
import { CreateTaiShipmentBody, TaiShipmentStop } from './TAI';

export interface ShipmentsResponse {
  id: number;
  auth0UserId: string;
  companyId: string;
  staffId: string;
  shipmentId: string;
  deliveryDate: string;
  pickupLocation: string;
  dropOffLocation: string;
  carrierSCAC: string;
  carrierName: string;
  totalSell: number;
  status: string;
  paymentStatus: string;
  shipmentType: string;
  weightUnits: string;
  dimensionUnits: string;
  itemCatalog: {
    packaging: string;
    quantity: number;
    weight: number;
  }[];
  shipmentsDocuments: {
    attachmentType: string;
    attachmentUrl: string;
  }[];
  firstPickup: {
    city: string;
    state: string;
    zipCode: string;
  };
  lastDrop: {
    city: string;
    state: string;
    zipCode: string;
  };
  users: {
    companyName: string;
  }[];
  updatedAt: string;
  createdAt: string;
}

export interface ShipmentDetails {
  id: number;
  shipmentId: number;
  companyId: string;
  staffId: string;
  auth0UserId: string;
  latitude: number;
  longitude: number;
  lastLocationUpdate: string;
  deliveryDate: string;
  pickupLocation: string;
  dropOffLocation: string;
  carrierSCAC: string;
  carrierName: string;
  priceTotal: number;
  paidAmount: number;
  priceLineHaul: number;
  priceFuelSurcharge: number;
  accessorialsSum: number;
  totalSell: number;
  status: string;
  taiStatus: string;
  stackable: boolean;
  mileage: number;
  shipmentType: string;
  dimensionUnits: string;
  weightUnits: string;
  createdAt: string;
  updatedAt: string;
  itemCatalog: {
    id: number;
    auth0UserId: string;
    companyId: string;
    staffId: string;
    itemDescription: string;
    nmfc: string;
    weight: number;
    quantity: number;
    packaging: string;
    length: number;
    width: number;
    height: number | null;
    freightClass: string;
    hazardousMaterials: boolean;
    UNNumber: string;
    packingGroup: string;
    quoteTableId: number | null;
    shipmentTableId: number;
    quoteLineItem: any;
    createdAt: string;
    updatedAt: string | null;
  }[];
  shipmentsDocuments: {
    attachmentType: string;
    attachmentUrl: string;
  }[];
  shipmentStops: TaiShipmentStop[];
  transactions: ShipmentTransaction[];
  paymentStatus: string;
  extraCharges: ShipmentExtraCharge[] | [];
  initialTaiShipmentJson: CreateTaiShipmentBody;
  podSignedBy: string;
  customerPONumber: string;
  shipperReferenceNumber: string;
  shipmentPaymentTerms: string | null;
}
export interface ShipmentPaymentDetails {
  transactions: ShipmentTransaction[];
  paymentStatus: string;
  paidAmount: number;
  totalSell: number;
  firstPaidAmount: number;
  extraCharges: ShipmentExtraCharge[] | [];
  priceLineItems: ShipmentPriceLineItem[] | [];
}
export interface ShipmentPriceLineItem {
  description: string;
  amount: number;
}

export enum ShipmentPaymentStatuses {
  PENDING = 'Pending',
  PAID = 'Paid',
}

export enum ShipmentExtraChargeTypes {
  BEFORE_INVOICE = 'beforeInvoice',
  AFTER_INVOICE = 'afterInvoice',
}
export interface ShipmentExtraCharge {
  id: number;
  shipmentId: number;
  additionalCharge: number;
  status: ShipmentPaymentStatuses;
  type: ShipmentExtraChargeTypes;
  createdFromBackOfficeShipmentCreation: boolean;
  createdBeforeMainPayment: boolean;
  createdBasedOnFailedPayment: boolean;
}

export interface TaiInvoice {
  invoiceId: number;
  shipmentId: number;
  billingOrganization: {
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
    webAddress: string;
    parentIds: string;
    referenceNumber: string;
    notes: string;
    modifiedById: number;
    modifiedByName: string;
    modifiedDate: string;
    createdDate: string;
  };
  payerOrganization: {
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
    webAddress: string;
    parentIds: string;
    referenceNumber: string;
    notes: string;
    modifiedById: number;
    modifiedByName: string;
    modifiedDate: string;
    createdDate: string;
  };
  invoiceAccountingProfile: {
    paymentPreference: string;
    creditLimit: number;
    paymentTerms: number;
    taxNumber: string;
    preferredInvoicingMethod: string;
    invoiceDeliveryInstructions: string;
    podRequiredWithInvoice: boolean;
    bolRequiredWithInvoice: boolean;
    customReferenceNumber: string;
  };
  invoiceDate: string;
  invoiceNumber: string;
  invoiceDueDate: string;
  printedDate: string;
  factorDate: string;
  isRevision: boolean;
  totalAmount: number;
  totalAmountApplied: number;
  paymentStatus: string;
  externalSync: {
    amount: number;
    date: string;
    status: string;
    referenceNumber: string;
  };
  lineItems: {
    invoiceLineItemId: number;
    quantity: number;
    description: string;
    accessorialCode: string;
    amount: number;
    externalSync: {
      amount: number;
      date: string;
      status: string;
      referenceNumber: string;
    };
    account: {
      generalLedgerAccountId: number;
      accountName: string;
      accountCode: string;
      accountType: string;
      creditAccount: boolean;
    };
  }[];
  paymentLineItems: {
    invoicePaymentLineItemId: number;
    invoiceId: number;
    invoiceNumber: string;
    shipmentId: number;
    amountApplied: number;
  }[];
  invoiceRecipients: string[];
}

export interface TaiInvoicePaymentLineItem {
  invoicePaymentLineItemId: number;
  invoiceId: number;
  invoiceNumber: string;
  shipmentId: number;
  amountApplied: number;
}

export interface TaiInvoicePaymentResponse {
  invoicePaymentId: number;
  billingOrganization: {
    organizationId: number;
    name: string;
    address: {
      streetAddress: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    billToAddress: {
      streetAddress: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    phone: string;
    mobile: string;
    webAddress: string;
    parentIds: string;
    modifiedById: number;
    modifiedByName: string;
    organizationType: string;
    modifiedDate: string;
    createdDate: string;
  };
  payerOrganization: {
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
    parentIds: string;
    modifiedById: number;
    modifiedByName: string;
    organizationType: string;
    modifiedDate: string;
    createdDate: string;
  };
  checkDate: string;
  checkRef: string;
  paymentType: string;
  externalSync: {
    amount: number;
    date: string;
    status: string;
  };
  lineItems: TaiInvoicePaymentLineItem[];
}
export interface ShipmentDetailedResponse extends Shipment {
  itemCatalog: ItemCatalog[];
  transactions: ShipmentTransaction[];
  shipmentsDocuments: {
    attachmentType: ShipmentsDocuments['attachmentType'];
    attachmentUrl: ShipmentsDocuments['attachmentUrl'];
    createdAt: ShipmentsDocuments['createdAt'];
  }[];
  shipmentStops: ShipmentStops[];

  extraCharges: {
    id: ExtraCharge['id'];
    additionalCharge: ExtraCharge['additionalCharge'];
    status: ExtraCharge['status'];
    type: ExtraCharge['type'];
    createdFromBackOfficeShipmentCreation: ExtraCharge['createdFromBackOfficeShipmentCreation'];
  }[];
}

export interface ShipmentList extends Shipment {
  itemCatalog: {
    packaging: ItemCatalog['packaging'];
    quantity: ItemCatalog['quantity'];
    weight: ItemCatalog['weight'];
  }[];
  shipmentStops: {
    stopType: ShipmentStops['stopType'];
    city: ShipmentStops['city'];
    state: ShipmentStops['state'];
    zipCode: ShipmentStops['zipCode'];
  }[];
}
export interface TaiShipmentPricingDetails {
  shipmentId: number;
  payerOrganization: string;
  payerOrganizationId: number;
  totalBuy: number;
  totalSell: number;
  vendors: TaiShipmentPricingDetailsVendor[];
}
export interface TaiShipmentPricingDetailsVendor {
  vendorId: number;
  name: string;
  vendorType: string;
  transitType: string;
  charges: TaiShipmentPricingDetailsCharge[];
}
export interface TaiShipmentPricingDetailsCharge {
  chargeType: string;
  buy: number;
  sell: number;
  accessorialId?: number;
  accessorialName?: string;
  accessorialType?: string;
}
