import { describe, expect, it } from '@jest/globals';

import { contactFormSchema } from '../schemas';

function firstError(result: { success: boolean; error?: { issues: { message: string }[] } }): string | null {
  return result.success ? null : (result.error?.issues[0]?.message ?? 'unknown');
}

describe('contact form validation', () => {
  const valid = { name: 'Mamie', phone: '6 00 00 11 22', canCall: true, isSos: false };

  it('accepts a name and a +237 number, spaces removed', () => {
    expect(contactFormSchema.parse(valid).phone).toBe('600001122');
  });

  it('name required, at most 20 characters (watch screen)', () => {
    expect(firstError(contactFormSchema.safeParse({ ...valid, name: ' ' }))).toBe('validation.required');
    expect(firstError(contactFormSchema.safeParse({ ...valid, name: 'M'.repeat(21) }))).toBe('validation.contactNameTooLong');
  });

  it('number: 9 digits starting with 6', () => {
    expect(firstError(contactFormSchema.safeParse({ ...valid, phone: '' }))).toBe('validation.required');
    expect(firstError(contactFormSchema.safeParse({ ...valid, phone: '799001122' }))).toBe('validation.phoneInvalid');
  });
});
