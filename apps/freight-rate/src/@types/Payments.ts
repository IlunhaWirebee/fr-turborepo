import { User } from './main';

export interface PaymentMethodResponse {
  id: string;
  customer_id: string;
  merchant_id: string;
  user_id: string;
  nickname: string;
  has_cvv: number;
  is_default: number;
  method: string;
  person_name: string;
  card_type: string;
  card_last_four: string;
  card_exp: string;
  bank_name: string | null;
  bank_type: string | null;
  bank_holder_type: string | null;
  address_1: string;
  address_2: string;
  address_city: string;
  address_state: string;
  address_zip: string;
  address_country: string;
  purged_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  meta: {
    cardDisplay: string;
    routingDisplay: string | null;
    accountDisplay: string | null;
    eligibleForCardUpdater: boolean;
    storageState: string;
    fingerprint: string;
    errors: any[];
    prepaid: boolean;
  };
  bin_type: string;
  au_enrolled: number;
  au_last_event: string | null;
  au_last_event_at: string | null;
  card_exp_datetime: string;
  is_usable_in_vt: boolean;
  is_tokenized: boolean;
  customer: {
    id: string;
    firstname: string;
    lastname: string;
    company: string;
    email: string;
    cc_emails: any[] | null;
    cc_sms: any[] | null;
    phone: string;
    address_1: string;
    address_2: string;
    address_city: string;
    address_state: string;
    address_zip: string;
    address_country: string;
    notes: string | null;
    reference: string;
    options: any[] | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    allow_invoice_credit_card_payments: boolean;
    gravatar: boolean;
    has_address: boolean;
    missing_address_components: any[];
  };
}
export enum StripePaymentTypes {
  CARD = 'card',
  US_BANK_ACCOUNT = 'us_bank_account',
}
export enum StripePaymentIntentStatuses {
  SUCCEEDED = 'succeeded',
  PROCESSING = 'processing',
}
export interface StripePaymentMethodResponse {
  id: string;
  object: string;
  allow_redisplay: string;
  billing_details: {
    address: {
      city: string;
      country: string;
      line1: string;
      line2: string;
      postal_code: string;
      state: string;
    };
    email: string | null;
    name: string;
    phone: string;
  };
  card: {
    brand: string;
    checks: {
      address_line1_check: string;
      address_postal_code_check: string;
      cvc_check: string;
    };
    country: string;
    display_brand: string;
    exp_month: number;
    exp_year: number;
    fingerprint: string;
    funding: string;
    generated_from: string | null;
    last4: string;
    networks: {
      available: string[];
      preferred: string | null;
    };
    three_d_secure_usage: {
      supported: boolean;
    };
    wallet: string | null;
  };
  created: number;
  customer: string;
  livemode: boolean;
  metadata: Record<string, any>;
  type: StripePaymentTypes;
  pmId: string;
  paymentProcessor: string;
  us_bank_account: USBankAccount;
}

interface USBankAccount {
  account_holder_type: 'individual' | 'company';
  account_type: 'checking' | 'savings';
  bank_name: string;
  financial_connections_account: null;
  fingerprint: string;
  last4: string;
  networks: {
    preferred: 'ach';
    supported: string[];
  };
  routing_number: string;
  status_details: Record<string, unknown>;
}

export interface PaymentIntentResponse {
  id: string;
  object: string;
  amount: number;
  amount_capturable: number;
  amount_details:
    | {
        tip: any;
      }
    | undefined;
  amount_received: number;
  application: string | null;
  application_fee_amount: number | null;
  automatic_payment_methods: {
    enabled: boolean;
  };
  canceled_at: string | null;
  cancellation_reason: string | null;
  capture_method: string;
  client_secret: string;
  confirmation_method: string;
  created: number;
  currency: string;
  customer: string | null;
  description: string | null;
  invoice: string | null;
  last_payment_error: Record<string, any> | null;
  latest_charge: string | null;
  livemode: boolean;
  metadata: Record<string, any>;
  next_action: Record<string, any> | null;
  on_behalf_of: string | null;
  payment_method: string | null;
  payment_method_options: {
    card: {
      installments: number | null;
      mandate_options: Record<string, any> | null;
      network: string | null;
      request_three_d_secure: string;
    };
    link: {
      persistent_token: string | null;
    };
  };
  payment_method_types: string[];
  processing: Record<string, any> | null;
  receipt_email: string | null;
  review: string | null;
  setup_future_usage: string | null;
  shipping: Record<string, any> | null;
  source: string | null;
  statement_descriptor: string | null;
  statement_descriptor_suffix: string | null;
  status: string;
  transfer_data: string | null;
  transfer_group: string | null;
}

export interface StripeCustomerCreationRes {
  id: string;
  object: string;
  address: null | {
    line1: string;
    line2: string;
    city: string;
    state: string;
    postal_code: string;
  };
  balance: number;
  created: number;
  currency: null | string;
  default_source: null | string;
  delinquent: boolean;
  description: null | string;
  discount: null | string;
  email: string;
  invoice_prefix: string;
  invoice_settings: {
    custom_fields: null | any[];
    default_payment_method: null | string;
    footer: null | string;
    rendering_options: null | any;
  };
  livemode: boolean;
  metadata: Record<string, any>;
  name: string;
  next_invoice_sequence: number;
  phone: null | string;
  preferred_locales: string[];
  shipping: null | any;
  tax_exempt: string;
  test_clock: null | string;
}

export interface StripeCustomerCreation {
  email: string;
  name: string;
  description: string;
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    postal_code: string;
  };
  phone: string;
}

export interface StripePaymentItemProps {
  paymentMethod: StripePaymentMethodResponse;
  setDeleteModalState: any;
  setInitialValues: any;
  isPrimary: boolean;
  user: User;
  isMakingPaymentMethodAsDefaultLoading: boolean;
  makePaymentMethodAsPrimary: any;
}

export interface DwollaFoundingSource {
  accountNumber: string;
  bankLogoUrl: string;
  bankName: string;
  companyId: string;
  createdAt: string;
  dwollaCustomerId: string;
  fundingSourceId: string;
  id: number;
  microDepositStatus: string;
  name: string;
  paymentProcessor: string;
  pmId: string;
  staffId: string;
  status: string;
  type: string;
  updatedAt: string | null;
}
export interface DwollaPaymentItemProps {
  paymentMethod: DwollaFoundingSource;
  setDeleteModalState: any;
  setInitialValues: any;
  isPrimary: boolean;
  user: User;
  setSelectedFoundingSource: (foundingSorce: DwollaFoundingSource) => void;
  setVerifyMicroDepositModalState: (state: boolean) => void;
}
export interface DwollaMicroDepositsResponse {
  success: boolean;
  error?: {
    code: string;
    message: string;
    _embedded: {
      errors: {
        code: string;
        message: string;
        path: string;
        _links: any;
      }[];
    };
  };
}
