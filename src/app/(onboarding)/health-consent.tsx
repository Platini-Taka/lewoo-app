import { router, useLocalSearchParams } from 'expo-router';

import { HealthConsentView } from '@/features/health';
import { useSelectedWatch } from '@/features/watches';

/** After the child profile (or from the Health tab): health tracking consent. */
export default function HealthConsentScreen() {
  // from=sign-up: last step of the set-up, the child profile is saved and cannot be reopened.
  const params = useLocalSearchParams<{ from?: string }>();
  const { watch } = useSelectedWatch();
  const toHealth = () => router.replace('/health');

  return (
    <HealthConsentView
      watchId={watch?.id}
      onDone={toHealth}
      onOpenPrivacy={() => router.push('/settings/privacy')}
      onBack={params.from === 'sign-up' ? undefined : () => (router.canGoBack() ? router.back() : toHealth())}
    />
  );
}
