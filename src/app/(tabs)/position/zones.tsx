import { router } from 'expo-router';

import { ZonesView } from '@/features/geofences';
import { PositionSwitch, openPositionView } from '@/features/location';

export default function ZonesScreen() {
  return (
    <ZonesView
      header={<PositionSwitch value="zones" onChange={(view) => openPositionView(view, 'zones')} />}
      onNewGeofence={(watchId) => router.push({ pathname: '/watch/new-geofence', params: { watchId } })}
      onAddWatch={() => router.push('/prepare-watch')}
    />
  );
}
