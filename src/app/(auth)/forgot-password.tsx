import { router } from 'expo-router';

import { ForgotPasswordView } from '@/features/auth';

export default function ForgotPasswordScreen() {
  return (
    <ForgotPasswordView
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))}
      onDone={() => router.replace({ pathname: '/sign-in', params: { reset: 'done' } })}
    />
  );
}
