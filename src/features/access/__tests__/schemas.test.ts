import { describe, expect, it } from '@jest/globals';

import { inviteFormSchema } from '../schemas';

function firstError(result: { success: boolean; error?: { issues: { message: string }[] } }): string | null {
  return result.success ? null : (result.error?.issues[0]?.message ?? 'unknown');
}

describe('invite form validation', () => {
  const valid = { name: 'Oncle Paul', phone: '6 77 88 99 00', role: 'viewer', watchIds: ['watch-nathan'] };

  it('accepts a first name, a +237 number, a role and at least one child', () => {
    expect(inviteFormSchema.parse(valid)).toMatchObject({ phone: '677889900', role: 'viewer' });
  });

  it('first name required, number valid, one child at least', () => {
    expect(firstError(inviteFormSchema.safeParse({ ...valid, name: '' }))).toBe('validation.required');
    expect(firstError(inviteFormSchema.safeParse({ ...valid, phone: '12345' }))).toBe('validation.phoneInvalid');
    expect(firstError(inviteFormSchema.safeParse({ ...valid, watchIds: [] }))).toBe('validation.childRequired');
  });

  it('only Parent or Read only can be given (never admin)', () => {
    expect(inviteFormSchema.safeParse({ ...valid, role: 'admin' }).success).toBe(false);
  });
});
