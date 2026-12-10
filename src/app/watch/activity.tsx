import { router, useLocalSearchParams } from 'expo-router';

import { ActivityView, useSelectedWatch } from '@/features/watches';

export default function ActivityScreen() {
  const params = useLocalSearchParams<{ watchId?: string }>();
  const { watch } = useSelectedWatch();

  return (
    <ActivityView
      watchId={params.watchId ?? watch?.id}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/watch'))}
    />
  );
}
