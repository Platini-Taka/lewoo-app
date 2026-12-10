import { router, useLocalSearchParams } from 'expo-router';

import { InvitationView } from '@/features/access';
import { useAuthStatus } from '@/features/auth';

/** Opened from the SMS link lewoo://invitation/<token>, signed in or not. */
export default function InvitationScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const status = useAuthStatus();
  const leave = () => (router.canGoBack() ? router.back() : router.replace(status === 'signedIn' ? '/health' : '/welcome'));
  return (
    <InvitationView
      token={token}
      onBack={leave}
      onAccepted={() => router.replace(status === 'signedIn' ? '/health' : '/sign-up')}
      onDeclined={leave}
    />
  );
}
