import { CreateShipmentBody, ShipmentStop } from './TAI';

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
  shipmentStops: ShipmentStop[];
  transactions: ShipmentTransaction[];
  paymentStatus: string;
  extraCharges: ShipmentExtraCharge[] | [];
  initialTaiShipmentJson: CreateShipmentBody;
  podSignedBy: string;
  customerPONumber: string;
  shipperReferenceNumber: string;
}
export interface ShipmentPaymentDetails {
  transactions: ShipmentTransaction[];
  paymentStatus: string;
  paidAmount: number;
  firstPaidAmount: number;
  extraCharges: ShipmentExtraCharge[] | [];
  priceLineItems: ShipmentPriceLineItem[] | [];
}
export interface ShipmentPriceLineItem {
  description: string;
  amount: number;
}

enum ShipmentPaymentStatuses {
  PENDING = 'Pending',
  PAID = 'Paid',
}

enum ShipmentExtraChargeTypes {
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
export interface ShipmentTransaction {
  id: number;
  companyId: string;
  shipmentId: number;
  transactionId: string;
  transactionDate: string;
  PaymentMethodId: string;
  method: string;
  lastFour: string;
  cardType: string;
  expMonth: number;
  expYear: number;
  totalAmount: number;
  totalRefunded: number | null;
  isCreatedFromTaiAfterSync: boolean;
  isPaymentFromTai: boolean;
  createdAt: string;
  status: string | null;
  dwollaFoundingSourceId?: string;
  stripeCustomerId: string;
  dwollaBankUrl: string;
  dwollaBankType: string;
  dwollaBankAccNum: string;
  dwollaBankName: string;
  bankAccountType: string;
  bankAccountLast4: string;
  bankAccountName: string;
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
  isCreatedFromTaiAfterSync?: boolean;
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
  lineItems: {
    invoicePaymentLineItemId: number;
    invoiceId: number;
    invoiceNumber: string;
    shipmentId: number;
    amountApplied: number;
  }[];
}
