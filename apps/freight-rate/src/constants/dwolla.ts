export const VERIFIED_FS = 'verified';
export const UNVERIFIED_FS = 'unverified';

export const INITIATED_MD = 'initiated';
export const ADDED_MD = 'added';
export const FAILED_MD = 'failed';
export const VERIFIED_MD = 'verified';

export const STRIPE = 'stripe';
export const DWOLLA = 'dwolla';

export const INVALID_STATE_CODE = 'InvalidResourceState';
export const TOO_MANY_ATTEMPTS_MESSAGE = 'Too many attempts.';

export const DWOLLA_PENDING_STATUS = 'pending';
export const DWOLLA_PROCESSED_STATUS = 'processed';
export const DWOLLA_CANCELLED_STATUS = 'cancelled';
export const DWOLLA_FAILED_STATUS = 'failed';

export const excludedStatuses = [DWOLLA_CANCELLED_STATUS, DWOLLA_FAILED_STATUS];

export const DWOLLA_VALIDATION_ERROR_CODE = 'ValidationError';
export const BANK_ALREADY_EXIST = 'Bank already exist';
export const BANK_WAS_ADDED = 'This bank account was already added.';
export const SOMETHING_WENT_WRONG = 'Something went wrong. Please try again later.';

export const DWOLLA_UNVERIFIED_CUSTOMER_WEEKLY_LIMIT = 5000;

export enum AddDwollaPaymentMethodSource {
  PAYMENT_PAGE = 'paymentPage',
  GET_A_QUOTE_PAGE = 'getAQuotePage',
}
