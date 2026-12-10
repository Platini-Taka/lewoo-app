import { router } from 'expo-router';

import { useUnreadAlertCount } from '@/features/alerts';
import { MapHomeView, PositionSwitch, openPositionView } from '@/features/location';
import { DevMenuTrigger } from '@/shared/dev/DevMenuTrigger';

// Long press on the map opens the developer menu (development builds only).
export default function PositionScreen() {
  const unreadAlerts = useUnreadAlertCount();

  return (
    <DevMenuTrigger>
      <MapHomeView
        unreadAlerts={unreadAlerts}
        header={<PositionSwitch value="map" onChange={(view) => openPositionView(view, 'map')} />}
        onOpenNotifications={() => router.push('/notifications')}
        onAddWatch={() => router.push('/watch/my-watches')}
        onCall={(watchId) => router.push({ pathname: '/call', params: { watchId } })}
        onMessage={() => router.navigate('/messages')}
        onHistory={(watchId) => router.push({ pathname: '/position/history', params: { watchId } })}
      />
    </DevMenuTrigger>
  );
}
