import { router, useLocalSearchParams } from 'expo-router';

import { HistoryView } from '@/features/location';
import { useSelectedWatch } from '@/features/watches';

export default function HistoryScreen() {
  const params = useLocalSearchParams<{ watchId?: string }>();
  const { watch } = useSelectedWatch();

  return (
    <HistoryView
      watchId={params.watchId ?? watch?.id}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/map'))}
    />
  );
}
