export type PasswordStrength = 'weak' | 'medium' | 'strong';

/** Indicative strength shown while typing. The only hard rule is the 8-character minimum (schemas.ts). */
export function passwordStrength(password: string): PasswordStrength | null {
  if (password.length === 0) return null;
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) => pattern.test(password)).length;
  if (password.length >= 12 && classes >= 3) return 'strong';
  if (password.length >= 8 && classes >= 2) return 'medium';
  return 'weak';
}
