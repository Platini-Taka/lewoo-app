import { describe, expect, it } from '@jest/globals';

import { resolveRedirect, type RedirectInput } from '../routing';

const base: RedirectInput = { status: 'signedOut', step: null, hasSession: false, hasWatch: undefined, segments: [] };

function at(...segments: string[]) {
  return { segments };
}

describe('resolveRedirect', () => {
  it('signed out: welcome, sign-in and sign-up step 1 only', () => {
    expect(resolveRedirect({ ...base, ...at() })).toBe('/welcome');
    expect(resolveRedirect({ ...base, ...at('(tabs)', 'position') })).toBe('/welcome');
    expect(resolveRedirect({ ...base, ...at('(auth)', 'sign-in') })).toBeNull();
    expect(resolveRedirect({ ...base, ...at('(onboarding)', 'sign-up') })).toBeNull();
    expect(resolveRedirect({ ...base, ...at('(onboarding)', 'prepare-watch') })).toBe('/welcome');
  });

  it('an invitation link opens whatever the session state', () => {
    const invitation = at('(auth)', 'invitation', '[token]');
    expect(resolveRedirect({ ...base, ...invitation })).toBeNull();
    expect(resolveRedirect({ ...base, status: 'onboarding', step: 'link-watch', hasSession: true, ...invitation })).toBeNull();
    expect(resolveRedirect({ ...base, status: 'signedIn', hasSession: true, hasWatch: true, ...invitation })).toBeNull();
    expect(resolveRedirect({ ...base, status: 'signedIn', hasSession: true, hasWatch: true, ...at('(auth)', 'sign-in') })).toBe('/health');
  });

  it('developer routes are always reachable', () => {
    expect(resolveRedirect({ ...base, ...at('dev') })).toBeNull();
    expect(resolveRedirect({ ...base, ...at('catalog') })).toBeNull();
  });

  it('sign-up in progress: back to the step reached, earlier steps stay reachable', () => {
    const verify = { ...base, status: 'onboarding', step: 'verify-code' } as const;
    expect(resolveRedirect({ ...verify, ...at() })).toBe('/verify-code');
    expect(resolveRedirect({ ...verify, ...at('(tabs)', 'position') })).toBe('/verify-code');
    expect(resolveRedirect({ ...verify, ...at('(onboarding)', 'sign-up') })).toBeNull();
    expect(resolveRedirect({ ...verify, ...at('(onboarding)', 'link-watch') })).toBe('/verify-code');
    expect(resolveRedirect({ ...verify, ...at('(auth)', 'welcome') })).toBeNull();
  });

  it('after the code is verified, account creation is not reachable again', () => {
    const link = { ...base, status: 'onboarding', step: 'link-watch', hasSession: true } as const;
    expect(resolveRedirect({ ...link, ...at('(onboarding)', 'sign-up') })).toBe('/link-watch');
    expect(resolveRedirect({ ...link, ...at('(auth)', 'welcome') })).toBe('/link-watch');
    expect(resolveRedirect({ ...link, ...at('(onboarding)', 'prepare-watch') })).toBeNull();
    expect(resolveRedirect({ ...link, ...at('watch', 'link-error') })).toBeNull();
    expect(resolveRedirect({ ...link, ...at('(onboarding)', 'child-profile') })).toBe('/link-watch');
  });

  it('signed in with a watch: Health, never auth or account creation; adding another watch and the health consent are allowed', () => {
    const signedIn = { ...base, status: 'signedIn', hasSession: true, hasWatch: true } as const;
    expect(resolveRedirect({ ...signedIn, ...at() })).toBe('/health');
    expect(resolveRedirect({ ...signedIn, ...at('(auth)', 'welcome') })).toBe('/health');
    expect(resolveRedirect({ ...signedIn, ...at('(onboarding)', 'sign-up') })).toBe('/health');
    expect(resolveRedirect({ ...signedIn, ...at('(onboarding)', 'verify-code') })).toBe('/health');
    expect(resolveRedirect({ ...signedIn, ...at('(onboarding)', 'prepare-watch') })).toBeNull();
    expect(resolveRedirect({ ...signedIn, ...at('(onboarding)', 'link-watch') })).toBeNull();
    expect(resolveRedirect({ ...signedIn, ...at('watch', 'link-error') })).toBeNull();
    expect(resolveRedirect({ ...signedIn, ...at('(onboarding)', 'health-consent') })).toBeNull();
    expect(resolveRedirect({ ...signedIn, ...at('(tabs)', 'contacts') })).toBeNull();
  });

  it('signed in without a watch: the watch set-up', () => {
    const noWatch = { ...base, status: 'signedIn', hasSession: true, hasWatch: false } as const;
    expect(resolveRedirect({ ...noWatch, ...at('(tabs)', 'position') })).toBe('/prepare-watch');
    expect(resolveRedirect({ ...noWatch, ...at('(onboarding)', 'child-profile') })).toBeNull();
    expect(resolveRedirect({ ...noWatch, ...at('(onboarding)', 'sign-up') })).toBe('/prepare-watch');
  });

  it('signed in, watches still loading: stays put', () => {
    expect(resolveRedirect({ ...base, status: 'signedIn', hasSession: true, ...at() })).toBeNull();
  });
});
