import { describe, expect, it } from '@jest/globals';

import { setMockScenario } from '@/mocks/testing';

import { authRepository } from '../repository';

describe('auth repository', () => {
  it('signs in with a phone and returns a masked number and a simulated token', async () => {
    setMockScenario('normal');
    const result = await authRepository.signIn({ identifier: '600 00 11 22', password: 'motdepasse' });
    expect(result.session.phoneMasked).toBe('+237 6•• •• 11 22');
    expect(result.accessToken).toMatch(/^sim_/);
    expect(JSON.stringify(result)).not.toContain('motdepasse');
  });

  it('signs in with an e-mail', async () => {
    setMockScenario('normal');
    const result = await authRepository.signIn({ identifier: 'parent@example.com', password: 'x' });
    expect(result.session.userId).toBeTruthy();
  });

  it('refuses a malformed identifier or an empty password', async () => {
    setMockScenario('normal');
    await expect(authRepository.signIn({ identifier: '12', password: 'motdepasse' })).rejects.toMatchObject({
      code: 'invalid_credentials',
    });
    await expect(authRepository.signIn({ identifier: '600001122', password: '' })).rejects.toMatchObject({
      code: 'invalid_credentials',
    });
  });

  it('sign-up sends a 6-digit code to the masked number', async () => {
    setMockScenario('normal');
    const challenge = await authRepository.signUp({
      name: 'Aïcha',
      phone: '600001122',
      email: '',
      password: 'motdepasse',
      acceptedTerms: true,
    });
    expect(challenge).toEqual({ phoneMasked: '+237 6•• •• 11 22', codeLength: 6, resendAfterS: 30 });
    await expect(authRepository.resendCode('600001122')).resolves.toMatchObject({ codeLength: 6 });
  });

  it('SMS code: only 123456 is accepted (development builds)', async () => {
    setMockScenario('normal');
    await expect(authRepository.verifyCode({ phone: '600001122', code: '482913' })).rejects.toMatchObject({
      code: 'invalid_code',
    });
    const result = await authRepository.verifyCode({ phone: '600001122', code: '123456' });
    expect(result.session.phoneMasked).toBe('+237 6•• •• 11 22');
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
