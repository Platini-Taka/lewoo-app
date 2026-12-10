import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStateStorage } from '@/shared/lib/secureStorage';

import type { AuthResult, AuthStatus, CodeChallenge, Session } from './types';

/** Onboarding steps, in order ("Étape X sur 5"). Values are the route names in app/(onboarding). */
export const ONBOARDING_STEPS = ['sign-up', 'verify-code', 'prepare-watch', 'link-watch', 'child-profile'] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export type MobileOperator = 'orange' | 'mtn' | 'camtel';

/** SMS code sent during sign-up. */
export interface PendingVerification {
  /** National number (9 digits): needed to verify or resend the code. Kept in encrypted storage only. */
  phone: string;
  phoneMasked: string;
  codeLength: number;
  /** When "resend" becomes available (ISO). */
  resendAvailableAt: string;
}

/** Watch set-up in progress (steps 3 to 5). */
export interface WatchSetupDraft {
  operator: MobileOperator | null;
  /** Returned by the "link watch" step, used to create the child profile. */
  linkId: string | null;
  /** When the linked watch sent its first position (ISO). */
  firstPositionAt: string | null;
}

interface PersistedSessionState {
  status: AuthStatus;
  /** Furthest onboarding step reached; null outside onboarding. */
  step: OnboardingStep | null;
  session: Session | null;
  /** Simulated token. The password is never stored, anywhere. */
  accessToken: string | null;
  verification: PendingVerification | null;
  draft: WatchSetupDraft;
}

interface SessionState extends PersistedSessionState {
  /** True once the persisted state was read back from secure storage. */
  hydrated: boolean;
  startSignUp: () => void;
  codeSent: (phone: string, challenge: CodeChallenge, now?: Date) => void;
  editPhone: () => void;
  verified: (result: AuthResult) => void;
  watchPrepared: (operator: MobileOperator) => void;
  watchLinked: (linkId: string, firstPositionAt: string) => void;
  onboardingCompleted: () => void;
  signedIn: (result: AuthResult) => void;
  signOut: () => void;
  /** Developer menu: restart sign-up from step 1, as a new user. */
  resetOnboarding: () => void;
}

const EMPTY_DRAFT: WatchSetupDraft = { operator: null, linkId: null, firstPositionAt: null };

const SIGNED_OUT: PersistedSessionState = {
  status: 'signedOut',
  step: null,
  session: null,
  accessToken: null,
  verification: null,
  draft: EMPTY_DRAFT,
};

/** Moves forward only: going back to an earlier screen never loses the furthest step. */
function furthest(current: OnboardingStep | null, next: OnboardingStep): OnboardingStep {
  if (current == null) return next;
  return ONBOARDING_STEPS.indexOf(next) > ONBOARDING_STEPS.indexOf(current) ? next : current;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      ...SIGNED_OUT,
      hydrated: false,

      startSignUp: () =>
        set((state) => (state.status === 'signedOut' ? { ...SIGNED_OUT, status: 'onboarding', step: 'sign-up' } : {})),

      codeSent: (phone, challenge, now = new Date()) =>
        set({
          status: 'onboarding',
          step: 'verify-code',
          verification: {
            phone,
            phoneMasked: challenge.phoneMasked,
            codeLength: challenge.codeLength,
            resendAvailableAt: new Date(now.getTime() + challenge.resendAfterS * 1000).toISOString(),
          },
        }),

      editPhone: () => set({ step: 'sign-up', verification: null }),

      verified: ({ session, accessToken }) =>
        set({ status: 'onboarding', step: 'prepare-watch', session, accessToken, verification: null }),

      watchPrepared: (operator) =>
        set((state) => ({
          step: state.status === 'onboarding' ? furthest(state.step, 'link-watch') : state.step,
          draft: { ...state.draft, operator },
        })),

      watchLinked: (linkId, firstPositionAt) =>
        set((state) => ({
          step: state.status === 'onboarding' ? furthest(state.step, 'child-profile') : state.step,
          draft: { ...state.draft, linkId, firstPositionAt },
        })),

      onboardingCompleted: () => set({ status: 'signedIn', step: null, verification: null, draft: EMPTY_DRAFT }),

      signedIn: ({ session, accessToken }) =>
        set({ ...SIGNED_OUT, status: 'signedIn', session, accessToken }),

      signOut: () => set(SIGNED_OUT),

      resetOnboarding: () => set({ ...SIGNED_OUT, status: 'onboarding', step: 'sign-up' }),
    }),
    {
      name: 'auth.state',
      version: 1,
      storage: createJSONStorage(() => secureStateStorage),
      partialize: ({ status, step, session, accessToken, verification, draft }): PersistedSessionState => ({
        status,
        step,
        session,
        accessToken,
        verification,
        draft,
      }),
      onRehydrateStorage: () => () => useSessionStore.setState({ hydrated: true }),
    },
  ),
);
