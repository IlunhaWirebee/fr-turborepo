import crypto, { timingSafeEqual } from 'crypto';
import { NextRouter } from 'next/router';
import generator from 'generate-password';
import {
  allPackageTypes,
  inLbFormWeightUnitsValue,
  packagingListForCmKg,
  packagingListForInLb,
} from '@/components/LineItems/Constants';
import { StripePaymentMethodResponse, StripePaymentTypes } from '@/@types/Payments';

const SIGNATURE_HEADER = 'intuit-signature';
const ALGORITHM = 'sha256';

export function encryptString(string: string, publicKey: string): string {
  // @ts-ignore
  const encrypted = crypto.publicEncrypt(publicKey, Buffer.from(string));

  return encrypted.toString('base64');
}

export function decryptString(token: string, privateKey: string): string {
  const decrypted = crypto.privateDecrypt(
    {
      key: privateKey,
      passphrase: '',
    },
    // @ts-ignore
    Buffer.from(token, 'base64'),
  );
  return decrypted.toString('utf8');
}

/**
 * Performs a timing-safe comparison of two strings to prevent timing attacks
 * @param a - First string to compare
 * @param b - Second string to compare
 * @returns boolean indicating if the strings are equal
 */
export function secureCompare(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);

  if (bufferA.length !== bufferB.length) {
    return false;
  }

  return timingSafeEqual(new Uint8Array(bufferA), new Uint8Array(bufferB));
}

export function fromBase64(str: string) {
  return Buffer.from(str, 'base64').toString('ascii').replace(/\\n/g, '\n');
}

type RemoveQueryParametersFunction = (router: NextRouter, paramsToRemove: string[]) => void;

export const removeQueryParameters: RemoveQueryParametersFunction = (router, paramsToRemove) => {
  const { pathname, query } = router;
  const updatedQuery = { ...query };

  for (const param of paramsToRemove) {
    delete updatedQuery[param];
  }

  router.replace({ pathname, query: updatedQuery }, undefined, { shallow: true });
};

export const removeQueryParametersWithoutScroll: RemoveQueryParametersFunction = (
  router,
  paramsToRemove,
) => {
  const { pathname, query } = router;
  const updatedQuery = { ...query };

  for (const param of paramsToRemove) {
    delete updatedQuery[param];
  }

  router.replace({ pathname, query: updatedQuery }, undefined, { scroll: false });
};

export function findLabelByValue(valueToFind: string, array: any[]): string {
  const packagingItem = array.find((item) => item.value === valueToFind);
  return packagingItem ? packagingItem.label : '';
}

export const formatDeliveryDate = (
  transitTime: number,
  pickUpDate = new Date(),
): { date: string; days: number } => {
  const deliveryDate = calcDeliveryDate(pickUpDate, transitTime);
  const today = new Date();

  const diffTime = Math.abs(deliveryDate.getTime() - today.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const day = deliveryDate.getDate();
  const month = deliveryDate.getMonth() + 1;
  const year = deliveryDate.getFullYear();

  return {
    date: (month < 10 ? '0' : '') + month + '/' + (day < 10 ? '0' : '') + day + '/' + year,
    days: diffDays,
  };
};

export function calcDeliveryDate(fromDate, days) {
  let count = 0;
  while (count < days) {
    fromDate.setDate(fromDate.getDate() + 1);
    if (fromDate.getDay() != 0 && fromDate.getDay() != 6) count++;
  }
  return fromDate;
}

export function findAuthCookies(cookies: string): string | boolean {
  if (!cookies) {
    return false;
  }
  const match = cookies.match(/\.ASPXAUTH=(.+);/);
  if (!match) {
    return false;
  }
  return match[1];
}
export function findHubspotCookie(cookies: string | undefined): string | boolean {
  if (!cookies) {
    return false;
  }
  const match = cookies.match(/hubspotutk=([^;]+)/);
  if (!match) {
    return false;
  }
  return match[1];
}

export function countCookies(cookies: string): number {
  return cookies ? (cookies.match(/=/g) || []).length : 0;
}

export function convertHeadingToSlug(heading: string): string {
  if (!heading) {
    return '';
  }

  return heading.replace(/\s+/g, '-').toLowerCase();
}
function formatPhoneNumber(phoneNumber: string) {
  return phoneNumber.replace(/[^\d+]/g, '');
}

export function preparePhoneToTAIApi(phone: string) {
  if (!phone) {
    return '';
  }
  const formattedPhone = formatPhoneNumber(phone);
  if (formattedPhone.startsWith('+1')) {
    return formattedPhone;
  }
  if (formattedPhone.startsWith('1')) {
    return '+' + formattedPhone;
  }
  return '+1' + formattedPhone;
}
export const scrollToSection = (sectionId: string, addictionOffset: number = 0) => {
  const element = document.getElementById(sectionId);

  if (element) {
    const elemRect = element.getBoundingClientRect();
    const bodyRect = document.body.getBoundingClientRect();
    const offset = elemRect.top - bodyRect.top;

    window.scrollTo({
      top: offset - addictionOffset,
      behavior: 'smooth',
    });
  }
};

export const generatePassword = (): string => {
  const length = Math.floor(Math.random() * (15 - 8 + 1)) + 8; // 8 - 15

  return generator.generate({
    length,
    numbers: true,
    lowercase: true,
    uppercase: true,
    strict: true,
  });
};

export const getPalletPackaging = (length: number, width: number, defaultUnits: string) => {
  const packaging = '120';

  if (defaultUnits === inLbFormWeightUnitsValue) {
    switch (`${length}"x${width}"`) {
      case '40"x48"':
        return packagingListForInLb.find((item) => item.value === '120-1');
      case '48"x48"':
        return packagingListForInLb.find((item) => item.value === '120-2');
      case '60"x48"':
        return packagingListForInLb.find((item) => item.value === '120-3');
      default:
        return packagingListForInLb.find((item) => item.value === packaging);
    }
  } else {
    switch (`${length}x${width}`) {
      case '102x122':
        return packagingListForCmKg.find((item) => item.value === '120-1');
      case '122x122':
        return packagingListForCmKg.find((item) => item.value === '120-2');
      case '153x122':
        return packagingListForCmKg.find((item) => item.value === '120-3');
      default:
        return packagingListForInLb.find((item) => item.value === packaging);
    }
  }
};

export const getPackagingName = (packagingIndex, defaultUnits) => {
  const isStandardFRPackaging = packagingListForInLb.find((item) => item.value === packagingIndex);
  if (!isStandardFRPackaging) {
    return allPackageTypes.find((item) => item.value === packagingIndex)?.label;
  }
  if (defaultUnits === inLbFormWeightUnitsValue) {
    return packagingListForInLb.find((item) => item.value === packagingIndex)?.label;
  }
  return packagingListForCmKg.find((item) => item.value === packagingIndex)?.label;
};

export function getISODateWithoutTimeZone(date) {
  const dateTime = new Date(date);
  return new Date(dateTime.getTime() - dateTime.getTimezoneOffset() * 60000).toISOString();
}

export const removeGTMFromTaiDateIfItExist = (date: string) => {
  if (date?.length < 25) {
    return date;
  }
  const dividedDateArray = date.split('-');
  return dividedDateArray.slice(0, dividedDateArray.length - 1).join('-');
};

export function onKeyDownInsideForm(keyEvent: any) {
  const targetNames = ['zipCode', 'location', 'cityStateZipCode'];
  if (
    (keyEvent.charCode || keyEvent.keyCode) === 13 &&
    targetNames.includes(keyEvent.target.name)
  ) {
    keyEvent.preventDefault();
  }
}

export function roundToTwoDigitsAfterComma(floatNumber) {
  return parseFloat((Math.round(floatNumber * 100) / 100).toFixed(2));
}

export const compareArrays = (a: unknown[], b: unknown[]): boolean =>
  a.length === b.length && a.every((element, index) => element === b[index]);

export const findDifferentValuesFromArrays = (a: unknown[], b: unknown[]): unknown[] => {
  const filteredArray = a.filter((element) => !b.includes(element));
  return filteredArray;
};
export function findAuthCookiesFromLogin(setCookies: string[]): string | boolean {
  if (!setCookies) {
    return false;
  }
  for (const setCookie of setCookies) {
    const match = setCookie.match(/\.ASPXAUTH=(.+);/);
    if (match) {
      return match[1];
    }
  }

  return false;
}

export function setCookie(cName: string, cValue: string, exMilliseconds: number) {
  const d = new Date();
  d.setTime(d.getTime() + exMilliseconds);
  let expires = 'expires=' + d.toUTCString();
  document.cookie = cName + '=' + cValue + ';' + expires + ';path=/';
}
export function getCookie(cName: string) {
  let name = cName + '=';
  let decodedCookie = decodeURIComponent(document.cookie);
  let ca = decodedCookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) == ' ') {
      c = c.substring(1);
    }
    if (c.indexOf(name) == 0) {
      return c.substring(name.length, c.length);
    }
  }
  return '';
}
export const isExpiredQuote = (quote) => {
  const today = new Date();
  const pickUpDate = new Date(quote.pickUpDate);

  if (pickUpDate.toDateString() === today.toDateString()) {
    return false;
  }
  return pickUpDate < today;
};

export const getTaiUrl = () => {
  if (process.env.NEXT_PUBLIC_API_ENDPOINT_URL === 'https://freightrate.com') {
    return 'https://soterialogistics.taicloud.net';
  }
  return 'https://www.taibeta.net';
};
export function maskEmail(email: string): string {
  // Split the email address into local part and domain part
  const [localPart, domainPart] = email.split('@');

  // Check if the email format is correct
  if (!localPart || !domainPart) {
    throw new Error('Invalid email format');
  }

  let maskedLocalPart;

  if (localPart.length < 4) {
    // Mask the local part completely if it has fewer than 4 characters
    maskedLocalPart = localPart[0] + '*'.repeat(localPart.length - 1);
  } else {
    // Mask the local part, keeping the first and last characters visible
    maskedLocalPart =
      localPart[0] + '*'.repeat(localPart.length - 2) + localPart[localPart.length - 1];
  }

  // Combine the masked local part with the domain part
  return maskedLocalPart + '@' + domainPart;
}

export const getPaymentProcessor = (paymentMethodId: string, paymentMethods): string => {
  return paymentMethods.find((pm) => pm.pmId === paymentMethodId)?.paymentProcessor;
};
export const getStripePaymentMethodType = (
  paymentMethodId: string,
  paymentMethods: StripePaymentMethodResponse[],
): StripePaymentTypes | undefined => {
  return paymentMethods.find((pm) => pm.pmId === paymentMethodId)?.type;
};
export function capitalizeFirstLetter(string: string): string {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

export function getLastMonday(): Date {
  const today = new Date();
  const dayOfWeek = today.getUTCDay();
  const daysSinceMonday = (dayOfWeek + 6) % 7;
  const lastMonday = new Date(today.getTime() - daysSinceMonday * 24 * 60 * 60 * 1000);

  lastMonday.setUTCHours(0, 0, 0, 0);

  return lastMonday;
}

export function cleanAndLimitTransactionId(transactionId: string): string {
  // Remove special characters
  const cleanedString = transactionId.replace(/[^a-zA-Z0-9\s]/g, '');
  // Limit to 20 characters
  return cleanedString.length > 20 ? cleanedString.slice(0, 20) : cleanedString;
}

export const formatStringToFirstCapitalLetter = (string: string): string => {
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
};

export const formatStringToBoolean = (string: string): boolean => {
  return string === 'true';
};

export function isRequestValid(headers: any, payload: string, verifier: string): boolean {
  const signature = headers[SIGNATURE_HEADER];

  if (!signature) {
    return false;
  }

  try {
    // @ts-ignore
    const hmac = crypto.createHmac(ALGORITHM, Buffer.from(verifier, 'utf8'));
    hmac.update(payload, 'utf8');

    const calculatedSignature = hmac.digest('base64');

    return calculatedSignature === signature;
  } catch (error) {
    return false;
  }
}
