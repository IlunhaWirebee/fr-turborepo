import { useMemo } from 'react';

export const usePhoneNumber = (e164PhoneNumber: string) => {
  const NANPFormat = useMemo(() => e164ToNanp(e164PhoneNumber), [e164PhoneNumber]);
  console.log('🚀 ~ usePhoneNumber ~ NANPFormat:', NANPFormat);

  return NANPFormat;
};

export function e164ToNanp(e164PhoneNumber) {
  if (!e164PhoneNumber) {
    return '';
  }

  // Remove any non-digit characters (e.g., '+', '-', '(', ')', ' ', etc.)
  const digitsOnly = e164PhoneNumber.replace(/\D/g, '');

  // Check if the number is in E.164 format (starts with '+1')
  if (digitsOnly.startsWith('1')) {
    // Extract the area code (first 3 digits)
    const areaCode = digitsOnly.slice(1, 4);

    // Extract the central office code (next 3 digits)
    const centralOfficeCode = digitsOnly.slice(4, 7);

    // Extract the subscriber number (last 4 digits)
    const subscriberNumber = digitsOnly.slice(7);

    // Format the number as (NANP format: (XXX) XXX-XXXX)
    const nanpFormat = `+1 (${areaCode}) ${centralOfficeCode}-${subscriberNumber}`;

    return nanpFormat;
  }

  // If the input is not in E.164 format, return it as is
  return e164PhoneNumber;
}
