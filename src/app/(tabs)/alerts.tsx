import { router } from 'expo-router';

import { ZonesAlertsView } from '@/features/alerts';

export default function AlertsScreen() {
  return (
    <ZonesAlertsView
      onNewGeofence={(watchId) => router.push({ pathname: '/watch/new-geofence', params: { watchId } })}
      onOpenSos={(alertId) => router.push({ pathname: '/sos/[alertId]', params: { alertId } })}
      onAddWatch={() => router.push('/prepare-watch')}
    />
  );
}
