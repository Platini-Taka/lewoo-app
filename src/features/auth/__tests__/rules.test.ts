import { describe, expect, it } from '@jest/globals';

import { passwordStrength } from '../rules';

describe('passwordStrength', () => {
  it('grades passwords', () => {
    expect(passwordStrength('')).toBeNull();
    expect(passwordStrength('abc')).toBe('weak');
    expect(passwordStrength('abcdefgh')).toBe('weak');
    expect(passwordStrength('abcdefg1')).toBe('medium');
    expect(passwordStrength('Douala-2026!')).toBe('strong');
  });
});
