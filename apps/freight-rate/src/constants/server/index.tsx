type ServerErrorsConstants = {
  linkExpired?: string;
  linkInvalid?: string;
  serverError?: string;
  invalidGrant?: string;
  userNotExist?: string;
  emailNotVerified?: string;
};

export const serverErrorsConstants: ServerErrorsConstants = {
  linkExpired: 'expired',
  linkInvalid: 'incorrect_link',
  serverError: 'server_error',
  invalidGrant: 'invalid_grant',
  userNotExist: 'user_not_exist',
  emailNotVerified: 'email_not_verified',
};
