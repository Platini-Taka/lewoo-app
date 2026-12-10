import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authRepository } from './repository';
import type { Session, SignInInput, SignUpInput, VerifyCodeInput } from './types';

export const authKeys = {
  session: ['auth', 'session'] as const,
};

export function useSession() {
  return useQuery({ queryKey: authKeys.session, queryFn: () => authRepository.getSession(), staleTime: Infinity });
}

function useSessionMutation<TInput>(mutationFn: (input: TInput) => Promise<Session>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (session) => queryClient.setQueryData(authKeys.session, session),
  });
}

export function useSignIn() {
  return useSessionMutation((input: SignInInput) => authRepository.signIn(input));
}

export function useVerifyCode() {
  return useSessionMutation((input: VerifyCodeInput) => authRepository.verifyCode(input));
}

export function useSignUp() {
  return useMutation({ mutationFn: (input: SignUpInput) => authRepository.signUp(input) });
}

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: (phone: string) => authRepository.requestPasswordReset(phone) });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => authRepository.signOut(),
    // Nothing from the previous account may stay on screen.
    onSuccess: () => queryClient.clear(),
  });
}
