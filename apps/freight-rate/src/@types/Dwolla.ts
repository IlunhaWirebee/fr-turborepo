export interface CreateDwollaUnverifiedCustomersBody {
  firstName: string;
  lastName: string;
  email: string;
  ip: string;
  businessName: string;
}
interface Link {
  href: string;
}

interface CustomerLink {
  self: Link;
}

interface Customer {
  _links: CustomerLink;
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  type: string;
  status: string;
  created: string;
}

interface Embedded {
  customers: Customer[];
}

interface Links {
  first: Link;
  last: Link;
  self: Link;
}

export interface CustomersApiResponse {
  _links: Links;
  _embedded: Embedded;
  total: number;
}
export interface DwollaBankAccount {
  routingNumber: string;
  accountNumber: string;
  type: string;
  name: string;
}

export interface DwollaFundingSourceResponse {
  _links: {
    'transfer-from-balance': {
      href: string;
      type: string;
      'resource-type': string;
    };
    self: {
      href: string;
      type: string;
      'resource-type': string;
    };
    'transfer-to-balance': {
      href: string;
      type: string;
      'resource-type': string;
    };
    'transfer-send': {
      href: string;
      type: string;
      'resource-type': string;
    };
    remove: {
      href: string;
      type: string;
      'resource-type': string;
    };
    customer: {
      href: string;
      type: string;
      'resource-type': string;
    };
    'transfer-receive': {
      href: string;
      type: string;
      'resource-type': string;
    };
  };
  id: string;
  status: string;
  type: string;
  bankAccountType: string;
  name: string;
  created: string;
  removed: boolean;
  channels: string[];
  bankName: string;
  fingerprint: string;
}
export interface IVerifiedRoutingNum {
  address: string;
  bank_code: string;
  bank_name: string;
  horizontal_logo: string;
  logo: string;
  meta: {
    primary_color: string;
    secondary_color: string;
  };
  name: string;
  url: string;
}
export interface DwollaTransfersResponse {
  _links: {
    self: {
      href: string;
      type: string;
      'resource-type': string;
    };
    first: {
      href: string;
      type: string;
      'resource-type': string;
    };
    last: {
      href: string;
      type: string;
      'resource-type': string;
    };
    next: {
      href: string;
      type: string;
      'resource-type': string;
    };
  };
  _embedded: {
    transfers: DwollaTransferResponse[];
  };
}
export interface DwollaTransferResponse {
  _links: {
    cancel: {
      href: string;
      type: string;
      'resource-type': string;
    };
    source: {
      href: string;
      type: string;
      'resource-type': string;
    };
    'destination-funding-source': {
      href: string;
      type: string;
      'resource-type': string;
    };
    self: {
      href: string;
      type: string;
      'resource-type': string;
    };
    'source-funding-source': {
      href: string;
      type: string;
      'resource-type': string;
    };

    destination: {
      href: string;
      type: string;
      'resource-type': string;
    };
  };
  id: string;
  status: string;
  amount: {
    value: string;
    currency: string;
  };
  clearing: {
    source: string;
  };
  individualAchId: string;
  created: string;
}
