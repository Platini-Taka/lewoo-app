import { beforeEach, describe, expect, it } from '@jest/globals';

import { useSessionStore } from '../sessionStore';

const result = {
  session: { userId: 'member-mom', name: 'Aïcha', phoneMasked: '+237 6•• •• 11 22', plan: 'free' as const },
  accessToken: 'sim_token-0000000000000',
};

describe('session store', () => {
  beforeEach(() => useSessionStore.getState().signOut());

  it('walks through the onboarding steps', () => {
    const store = useSessionStore.getState();
    store.codeSent('699001122', { phoneMasked: '+237 6•• •• 11 22', codeLength: 6, resendAfterS: 30 }, new Date(0));
    expect(useSessionStore.getState()).toMatchObject({ status: 'onboarding', step: 'verify-code' });
    expect(useSessionStore.getState().verification?.resendAvailableAt).toBe('1970-01-01T00:00:30.000Z');

    store.verified(result);
    expect(useSessionStore.getState()).toMatchObject({ step: 'prepare-watch', verification: null });

    store.watchPrepared('mtn');
    store.watchLinked('link-1', '2026-01-01T07:42:00.000Z');
    expect(useSessionStore.getState()).toMatchObject({ step: 'child-profile', draft: { operator: 'mtn', linkId: 'link-1' } });

    // Going back to step 3 never loses the furthest step.
    store.watchPrepared('orange');
    expect(useSessionStore.getState().step).toBe('child-profile');

    store.onboardingCompleted();
    expect(useSessionStore.getState()).toMatchObject({ status: 'signedIn', step: null, accessToken: result.accessToken });
  });

  it('never keeps a password, and signing out clears everything', () => {
    useSessionStore.getState().signedIn(result);
    expect(JSON.stringify(useSessionStore.getState())).not.toMatch(/password/i);
    useSessionStore.getState().signOut();
    expect(useSessionStore.getState()).toMatchObject({ status: 'signedOut', session: null, accessToken: null });
  });

  it('reset sign-up goes back to step 1', () => {
    useSessionStore.getState().signedIn(result);
    useSessionStore.getState().resetOnboarding();
    expect(useSessionStore.getState()).toMatchObject({ status: 'onboarding', step: 'sign-up', session: null });
  });
});
