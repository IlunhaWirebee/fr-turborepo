import { parsePhoneNumber } from 'libphonenumber-js';
export const VALIDATION_RULES = {
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[\p{Zl}\p{P}\p{M}\p{S}])/gu,
  passwordWithoutSpecialChar: /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])/u,
  email: /^[\w+]+([-.+']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/,
  lang: /^[^\u0400-\u04FF]*$/,
  urlWithoutHttps: /^(?!https?:\/\/)[\w.-]+(?:\.[\w\.-]+)+[\w\-\._~:/?#[\]@!\$&'\(\)\*\+,;=.]+$/,
};

export function phoneNumberValidation(number: string | undefined): boolean {
  if (!number) {
    return true;
  }
  try {
    const phoneNumberUS = parsePhoneNumber(number, 'US');
    const phoneNumberCanada = parsePhoneNumber(number, 'CA');
    const isValidUS = phoneNumberUS && phoneNumberUS.isValid() && phoneNumberUS.country === 'US';
    const isValidCanada =
      phoneNumberCanada && phoneNumberCanada.isValid() && phoneNumberCanada.country === 'CA';

    return isValidUS || isValidCanada;
  } catch (e) {
    return false;
  }
}
export function isValidZipCode(zipCode: string | undefined) {
  if (!zipCode) {
    return false;
  }
  const postalCodeUSRegex = /^([0-9]{5})(?:[-\s]*([0-9]{4}))?$/;
  const postalCodeCARegex = /^([A-Z][0-9][A-Z])\s*([0-9][A-Z][0-9])$/;

  return postalCodeCARegex.test(zipCode) || postalCodeUSRegex.test(zipCode);
}
