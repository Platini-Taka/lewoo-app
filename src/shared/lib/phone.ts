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

/**
 * "+237 6•• •• 41 12" from a national number: only the last four digits are kept.
 * The app never displays or stores a full number after it has been sent.
 */
export function maskCameroonPhone(nationalNumber: string): string {
  const digits = digitsOnly(nationalNumber);
  return `${CAMEROON_DIAL_CODE} 6•• •• ${digits.slice(-4, -2)} ${digits.slice(-2)}`;
}
