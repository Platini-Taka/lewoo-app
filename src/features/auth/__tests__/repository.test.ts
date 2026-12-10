import { describe, expect, it } from '@jest/globals';

import { setMockScenario } from '@/mocks/testing';

import { authRepository } from '../repository';

describe('auth repository', () => {
  it('signs in and returns a session with a masked number', async () => {
    setMockScenario('normal');
    const session = await authRepository.signIn({ phone: '699001122', password: 'motdepasse' });
    expect(session.phoneMasked).toBe('+237 6•• •• 11 22');
  });

  it('refuses a malformed phone or a short password', async () => {
    setMockScenario('normal');
    await expect(authRepository.signIn({ phone: '12', password: 'motdepasse' })).rejects.toMatchObject({
      code: 'invalid_credentials',
    });
    await expect(authRepository.signIn({ phone: '699001122', password: 'court' })).rejects.toMatchObject({
      code: 'invalid_credentials',
    });
  });

  it('SMS code: 000000 is rejected, another 6-digit code is accepted', async () => {
    setMockScenario('normal');
    await expect(authRepository.verifyCode({ phone: '699001122', code: '000000' })).rejects.toMatchObject({
      code: 'invalid_code',
    });
    await expect(authRepository.verifyCode({ phone: '699001122', code: '482913' })).resolves.toHaveProperty('userId');
  });

  it('signs out', async () => {
    setMockScenario('normal');
    await authRepository.signOut();
    await expect(authRepository.getSession()).resolves.toBeNull();
  });

  it('error: fails with a network error', async () => {
    setMockScenario('error');
    await expect(authRepository.getSession()).rejects.toMatchObject({ code: 'network' });
  });
});
