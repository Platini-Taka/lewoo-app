import { router, useLocalSearchParams } from 'expo-router';

import { OfflineWatchView } from '@/features/alerts';
import { useSelectWatch } from '@/features/watches';

export default function OfflineWatchScreen() {
  const { watchId } = useLocalSearchParams<{ watchId?: string }>();
  const selectWatch = useSelectWatch();

  return (
    <OfflineWatchView
      watchId={watchId}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/map'))}
      onShowOnMap={(id) => {
        selectWatch(id);
        router.navigate('/map');
      }}
      onContactSupport={() => router.push('/settings/help')}
    />
  );
}
