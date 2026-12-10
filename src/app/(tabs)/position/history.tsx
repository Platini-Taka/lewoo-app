import { router, useLocalSearchParams } from 'expo-router';

import { HistoryView, PositionSwitch, openPositionView } from '@/features/location';
import { useSelectedWatch } from '@/features/watches';

export default function HistoryScreen() {
  const params = useLocalSearchParams<{ watchId?: string }>();
  const { watch } = useSelectedWatch();

  return (
    <HistoryView
      watchId={params.watchId ?? watch?.id}
      header={<PositionSwitch value="history" onChange={(view) => openPositionView(view, 'history')} />}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/position'))}
    />
  );
}
