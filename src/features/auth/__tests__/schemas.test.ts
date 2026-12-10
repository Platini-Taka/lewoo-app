import { describe, expect, it } from '@jest/globals';

import { paymentFormSchema, resetPasswordFormSchema, signInSchema, signUpSchema, verifyCodeSchema } from '../schemas';

/** i18n key of the first validation error, or null when the value is valid. */
function firstError(result: { success: boolean; error?: { issues: { message: string }[] } }): string | null {
  return result.success ? null : (result.error?.issues[0]?.message ?? 'unknown');
}

describe('auth form validation', () => {
  it('sign-in: a Cameroon mobile number or an e-mail, and a password', () => {
    expect(firstError(signInSchema.safeParse({ identifier: '6 99 00 11 22', password: 'x' }))).toBeNull();
    expect(firstError(signInSchema.safeParse({ identifier: 'parent@example.com', password: 'x' }))).toBeNull();
    expect(firstError(signInSchema.safeParse({ identifier: '123', password: 'x' }))).toBe('validation.identifierInvalid');
    expect(firstError(signInSchema.safeParse({ identifier: '', password: 'x' }))).toBe('validation.required');
    expect(firstError(signInSchema.safeParse({ identifier: '699001122', password: '' }))).toBe('validation.required');
  });

  it('sign-up: name length, +237 number, optional e-mail, 8-character password, terms accepted', () => {
    const valid = { name: 'Aïcha', phone: '699 00 11 22', email: '', password: 'motdepasse', acceptedTerms: true };
    expect(signUpSchema.parse(valid).phone).toBe('699001122');
    expect(firstError(signUpSchema.safeParse({ ...valid, name: 'A' }))).toBe('validation.nameTooShort');
    expect(firstError(signUpSchema.safeParse({ ...valid, phone: '599001122' }))).toBe('validation.phoneInvalid');
    expect(firstError(signUpSchema.safeParse({ ...valid, email: 'pas-un-mail' }))).toBe('validation.emailInvalid');
    expect(firstError(signUpSchema.safeParse({ ...valid, password: 'court' }))).toBe('validation.passwordTooShort');
    expect(firstError(signUpSchema.safeParse({ ...valid, acceptedTerms: false }))).toBe('validation.termsRequired');
  });

  it('SMS code: exactly 6 digits', () => {
    expect(firstError(verifyCodeSchema.safeParse({ phone: '699001122', code: '123456' }))).toBeNull();
    expect(firstError(verifyCodeSchema.safeParse({ phone: '699001122', code: '12345' }))).toBe('validation.codeIncomplete');
  });

  it('new password: code, strength and matching confirmation', () => {
    const valid = { code: '123456', password: 'motdepasse', confirm: 'motdepasse' };
    expect(firstError(resetPasswordFormSchema.safeParse(valid))).toBeNull();
    expect(firstError(resetPasswordFormSchema.safeParse({ ...valid, password: 'court', confirm: 'court' }))).toBe(
      'validation.passwordTooShort',
    );
    expect(firstError(resetPasswordFormSchema.safeParse({ ...valid, confirm: 'autre' }))).toBe('validation.passwordMismatch');
  });

  it('payment: mobile money needs a +237 number, the card needs nothing', () => {
    expect(firstError(paymentFormSchema.safeParse({ method: 'orange_money', phone: '699001122' }))).toBeNull();
    expect(firstError(paymentFormSchema.safeParse({ method: 'mtn_momo', phone: '' }))).toBe('validation.required');
    expect(firstError(paymentFormSchema.safeParse({ method: 'card' }))).toBeNull();
  });
});
