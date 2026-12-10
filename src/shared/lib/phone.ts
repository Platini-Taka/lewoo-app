/** Cameroon country calling code, shown as the phone field prefix. */
export const CAMEROON_DIAL_CODE = '+237';

/** Cameroon mobile numbers have 9 digits after the country code. */
export const CAMEROON_NATIONAL_LENGTH = 9;

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function isCompleteCameroonNumber(value: string): boolean {
  return digitsOnly(value).length === CAMEROON_NATIONAL_LENGTH;
}
