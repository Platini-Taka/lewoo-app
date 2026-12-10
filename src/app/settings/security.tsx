import { router } from 'expo-router';

import { ForgotPasswordView } from '@/features/auth';

/** Signed in: change the password with an SMS code (same flow as "forgot password"). */
export default function SecurityScreen() {
  const back = () => (router.canGoBack() ? router.back() : router.replace('/settings'));
  return <ForgotPasswordView mode="change" onBack={back} onDone={back} />;
}
