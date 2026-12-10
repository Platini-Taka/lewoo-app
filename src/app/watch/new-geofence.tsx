import { router, useLocalSearchParams } from 'expo-router';

import { NewGeofenceForm } from '@/features/geofences';
import { useLastPosition } from '@/features/location';
import { useSelectedWatch } from '@/features/watches';

export default function NewGeofenceScreen() {
  const params = useLocalSearchParams<{ watchId?: string }>();
  const { watch } = useSelectedWatch();
  const watchId = params.watchId ?? watch?.id;
  const position = useLastPosition(watchId);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/position/zones'));

  return (
    <NewGeofenceForm
      // Re-centred on the child as soon as the last position arrives.
      key={position.data ? 'child' : 'default'}
      watchId={watchId}
      initialCenter={position.data ? { latitude: position.data.lat, longitude: position.data.lng } : undefined}
      onBack={back}
      onSaved={back}
    />
  );
}
