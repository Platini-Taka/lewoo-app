import { router } from 'expo-router';

import { SignUpStep } from '@/features/auth';

export default function SignUpScreen() {
  return (
    <SignUpStep
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}
      onCodeSent={() => router.push('/verify-code')}
    />
  );
}
