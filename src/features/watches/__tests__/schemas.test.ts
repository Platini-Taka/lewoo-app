import { describe, expect, it } from '@jest/globals';

import { childProfileSchema, linkWatchInputSchema } from '../schemas';

function firstError(result: { success: boolean; error?: { issues: { message: string }[] } }): string | null {
  return result.success ? null : (result.error?.issues[0]?.message ?? 'unknown');
}

describe('watch form validation', () => {
  it('registration code: 15 digits, spaces ignored', () => {
    expect(linkWatchInputSchema.parse({ registrationCode: '86 1234 5678 9012 3' }).registrationCode).toBe('861234567890123');
    expect(firstError(linkWatchInputSchema.safeParse({ registrationCode: '' }))).toBe('validation.required');
    expect(firstError(linkWatchInputSchema.safeParse({ registrationCode: '1234' }))).toBe('validation.regCodeInvalid');
  });

  it('child profile: name 2–20 characters, SIM number +237, relation chosen', () => {
    const valid = { childName: 'Nathan', simPhone: '6 00 00 99 00', relation: 'mother' };
    expect(childProfileSchema.parse(valid).simPhone).toBe('600009900');
    expect(firstError(childProfileSchema.safeParse({ ...valid, childName: 'N' }))).toBe('validation.nameTooShort');
    expect(firstError(childProfileSchema.safeParse({ ...valid, childName: 'N'.repeat(21) }))).toBe('validation.childNameTooLong');
    expect(firstError(childProfileSchema.safeParse({ ...valid, simPhone: '12' }))).toBe('validation.phoneInvalid');
    expect(firstError(childProfileSchema.safeParse({ ...valid, relation: undefined }))).toBe('validation.relationRequired');
  });
});
