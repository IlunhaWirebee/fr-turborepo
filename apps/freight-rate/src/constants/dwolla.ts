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

export const DWOLLA_PROCESSED_STATUS = 'processed';

export const PAYMENT_PENDING_STATUS = 'pending';
export const PAYMENT_CANCELLED_STATUS = 'cancelled';
export const PAYMENT_FAILED_STATUS = 'failed';

export const excludedStatuses = [PAYMENT_CANCELLED_STATUS, PAYMENT_FAILED_STATUS];
