export interface QuickBooksVendor {
  BillAddr: {
    Id?: string;
    Line1: string;
    City: string;
    CountrySubDivisionCode?: string;
    Country: string;
    PostalCode: string;
    Lat?: string;
    Long?: string;
  };
  Balance: number;
  AcctNum: string;
  Vendor1099: boolean;
  CurrencyRef: {
    value: string;
    name: string;
  };
  domain: string;
  sparse: boolean;
  Id: string;
  SyncToken: string;
  MetaData: {
    CreateTime: string;
    LastUpdatedTime: string;
  };
  GivenName: string;
  FamilyName: string;
  CompanyName: string;
  DisplayName: string;
  PrintOnCheckName: string;
  Active: boolean;
  V4IDPseudonym: string;
  PrimaryPhone: {
    FreeFormNumber: string;
  };
  PrimaryEmailAddr: {
    Address: string;
  };
  WebAddr: {
    URI: string;
  };
  TermRef: {
    value: string;
    name?: string;
  };
}

export interface QuickBooksBill {
  SyncToken: string;
  domain: string;
  VendorRef: {
    name: string;
    value: string;
  };
  TxnDate: string;
  TotalAmt: number;
  APAccountRef: {
    name: string;
    value: string;
  };
  Id: string;
  sparse: boolean;
  Line: Array<{
    DetailType: string;
    Amount: number;
    Id: string;
    AccountBasedExpenseLineDetail: {
      TaxCodeRef: {
        value: string;
      };
      AccountRef: {
        name: string;
        value: string;
      };
      BillableStatus: string;
    };
  }>;
  Balance: number;
  DueDate: string;
  MetaData: {
    CreateTime: string;
    LastUpdatedTime: string;
  };
}

export interface QuickBooksVendorCredit {
  SyncToken: string;
  domain: string;
  VendorRef: {
    name: string;
    value: string;
  };
  TxnDate: string;
  TotalAmt: number;
  APAccountRef: {
    name: string;
    value: string;
  };
  Id: string;
  sparse: boolean;
  Line: Array<{
    DetailType: string;
    Amount: number;
    Id: string;
    AccountBasedExpenseLineDetail: {
      TaxCodeRef: {
        value: string;
      };
      AccountRef: {
        name: string;
        value: string;
      };
      BillableStatus: string;
    };
  }>;
  Balance: number;
  MetaData: {
    CreateTime: string;
    LastUpdatedTime: string;
  };
}
export interface QuickBooksLegacyWebhookResponse {
  eventNotifications: Array<{
    realmId: string;
    dataChangeEvent: {
      entities: Array<{
        id: string;
        operation: string;
        name: string;
        lastUpdated: string;
      }>;
    };
  }>;
}

export interface QuickBooksCloudEvent {
  specversion: string;
  id: string;
  source: string;
  type: string;
  datacontenttype: string;
  time: string;
  intuitentityid: string;
  intuitaccountid: string;
  data: Record<string, unknown>;
}

export type QuickBooksCloudEventWebhookResponse = QuickBooksCloudEvent[];

export type QuickBooksWebhookResponse =
  | QuickBooksLegacyWebhookResponse
  | QuickBooksCloudEventWebhookResponse;
export interface QuickBooksBillPayment {
  SyncToken: string;
  domain: string;
  VendorRef: {
    name: string;
    value: string;
  };
  TxnDate: string;
  TotalAmt: number;
  PayType: string;
  PrivateNote: string;
  sparse: boolean;
  DocNumber: string;
  Line: Array<{
    Amount: number;
    LinkedTxn: Array<{
      TxnId: string;
      TxnType: string;
    }>;
  }>;
  Id: string;
  CheckPayment: {
    PrintStatus: string;
    BankAccountRef: {
      name: string;
      value: string;
    };
  };
  MetaData: {
    CreateTime: string;
    LastUpdatedTime: string;
  };
}
export interface QuickBooksTerm {
  Name: string;
  Active: boolean;
  Type: string;
  DueDays: number;
  DiscountDays: number;
  domain: string;
  sparse: boolean;
  Id: string;
  SyncToken: string;
  MetaData: {
    CreateTime: string;
    LastUpdatedTime: string;
  };
}
