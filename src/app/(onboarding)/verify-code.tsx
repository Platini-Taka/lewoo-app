import { router } from 'expo-router';

import { VerifyCodeStep } from '@/features/auth';

function backToSignUp() {
  if (router.canGoBack()) router.back();
  else router.replace('/sign-up');
}

export default function VerifyCodeScreen() {
  return (
    <VerifyCodeStep
      onBack={backToSignUp}
      onEditPhone={backToSignUp}
      // Replace: account creation cannot be reopened once the number is verified.
      onVerified={() => router.replace('/prepare-watch')}
    />
  );
}
