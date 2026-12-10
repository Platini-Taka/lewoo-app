import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useSegments } from 'expo-router';
import { useEffect } from 'react';

import { useWatches } from '@/features/watches';
import { usePreferencesStore } from '@/store';

import { authRepository } from './repository';
import { resolveRedirect } from './routing';
import { ONBOARDING_STEPS, useSessionStore, type OnboardingStep } from './sessionStore';
import type { AuthResult, AuthStatus, PaymentRequest, ResetPasswordInput, SignInInput, SignUpInput } from './types';

export const authKeys = {
  session: ['auth', 'session'] as const,
};

export function useSession() {
  return useQuery({ queryKey: authKeys.session, queryFn: () => authRepository.getSession(), staleTime: Infinity });
}

/** Session state kept on the phone: status, onboarding step reached, pending SMS code, watch set-up draft. */
export function useAuthState() {
  const status = useSessionStore((state) => state.status);
  const step = useSessionStore((state) => state.step);
  const verification = useSessionStore((state) => state.verification);
  const draft = useSessionStore((state) => state.draft);
  const hydrated = useSessionStore((state) => state.hydrated);
  return { status, step, verification, draft, hydrated };
}

export function useAuthStatus(): AuthStatus {
  return useSessionStore((state) => state.status);
}

/** True once the stored session has been read: render routes only after that. */
export function useAuthHydrated(): boolean {
  return useSessionStore((state) => state.hydrated);
}

/** Keeps the user on the routes allowed by the session (see routing.ts). Call once, in the root layout. */
export function useAuthRedirect(): void {
  const segments = useSegments();
  const status = useSessionStore((state) => state.status);
  const step = useSessionStore((state) => state.step);
  const hasSession = useSessionStore((state) => state.session != null);
  const watches = useWatches({ enabled: status === 'signedIn' });
  // A failing watch list must not lock the user out: the tabs show the error and a retry.
  const hasWatch = watches.isError ? true : watches.data === undefined ? undefined : watches.data.length > 0;
  const target = resolveRedirect({ status, step, hasSession, hasWatch, segments });

  useEffect(() => {
    if (target) router.replace(target);
  }, [target]);
}

function useApplyAuthResult() {
  const queryClient = useQueryClient();
  return (result: AuthResult) => queryClient.setQueryData(authKeys.session, result.session);
}

export function useSignIn() {
  const apply = useApplyAuthResult();
  const signedIn = useSessionStore((state) => state.signedIn);
  return useMutation({
    mutationFn: (input: SignInInput) => authRepository.signIn(input),
    onSuccess: (result) => {
      apply(result);
      signedIn(result);
    },
  });
}

/** Step 1: creates the account and sends the SMS code. */
export function useSignUp() {
  const codeSent = useSessionStore((state) => state.codeSent);
  return useMutation({
    mutationFn: (input: SignUpInput) => authRepository.signUp(input),
    onSuccess: (challenge, input) => codeSent(input.phone.replace(/\s/g, ''), challenge),
  });
}

/** Step 2: resends the SMS code to the pending number. */
export function useResendCode() {
  const codeSent = useSessionStore((state) => state.codeSent);
  return useMutation({
    mutationFn: (phone: string) => authRepository.resendCode(phone),
    onSuccess: (challenge, phone) => codeSent(phone, challenge),
  });
}

/** Step 2: checks the SMS code, then the user is signed in (watch set-up still to do). */
export function useVerifyCode() {
  const apply = useApplyAuthResult();
  const verified = useSessionStore((state) => state.verified);
  return useMutation({
    mutationFn: (input: { phone: string; code: string }) => authRepository.verifyCode(input),
    onSuccess: (result) => {
      apply(result);
      verified(result);
    },
  });
}

/** Step 2: back to step 1 to change the number. */
export function useEditPhone(): () => void {
  return useSessionStore((state) => state.editPhone);
}

/** "Step X of 5" for an onboarding screen. */
export function useOnboardingProgress(step: OnboardingStep): { step: number; totalSteps: number } {
  return { step: ONBOARDING_STEPS.indexOf(step) + 1, totalSteps: ONBOARDING_STEPS.length };
}

/** Steps 3 to 5 progress. */
export function useWatchSetup() {
  const watchPrepared = useSessionStore((state) => state.watchPrepared);
  const watchLinked = useSessionStore((state) => state.watchLinked);
  const onboardingCompleted = useSessionStore((state) => state.onboardingCompleted);
  return { watchPrepared, watchLinked, onboardingCompleted };
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: (phone: string) => authRepository.requestPasswordReset(phone) });
}

export function useResetPassword() {
  return useMutation({ mutationFn: (input: ResetPasswordInput) => authRepository.resetPassword(input) });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const signOut = useSessionStore((state) => state.signOut);
  return useMutation({
    mutationFn: () => authRepository.signOut(),
    // Signed out locally even if the network call fails: nothing from the account may stay on screen.
    onSettled: () => {
      signOut();
      queryClient.clear();
    },
  });
}

/** Developer menu: back to sign-up step 1, as a new user. */
export function useResetOnboarding(): () => void {
  const queryClient = useQueryClient();
  const reset = useSessionStore((state) => state.resetOnboarding);
  return () => {
    reset();
    queryClient.clear();
  };
}

/** Deletes the account, then leaves nothing of it on the phone (session, cache, preferences). */
export function useDeleteAccount() {
  const queryClient = useQueryClient();
  const signOut = useSessionStore((state) => state.signOut);
  const resetPreferences = usePreferencesStore((state) => state.resetPreferences);
  return useMutation({
    mutationFn: () => authRepository.deleteAccount(),
    onSuccess: () => {
      signOut();
      resetPreferences();
      queryClient.clear();
    },
  });
}

/** Lewoo Plus, step 1: asks the provider for a payment to approve on the phone. */
export function useStartPlusPayment() {
  return useMutation({ mutationFn: (request: PaymentRequest) => authRepository.startPlusPayment(request) });
}

/** Lewoo Plus, step 2: payment approved, the session now shows the new plan. */
export function useConfirmPlusPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reference: string) => authRepository.confirmPlusPayment(reference),
    onSuccess: (session) => queryClient.setQueryData(authKeys.session, session),
  });
}

export function useCancelPlus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => authRepository.cancelPlus(),
    onSuccess: (session) => queryClient.setQueryData(authKeys.session, session),
  });
}
