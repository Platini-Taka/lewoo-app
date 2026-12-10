import { router } from 'expo-router';

import { useUnreadAlertCount } from '@/features/alerts';
import { MapHomeView } from '@/features/location';
import { DevMenuTrigger } from '@/shared/dev/DevMenuTrigger';

// Long press on the map opens the developer menu (development builds only).
export default function MapScreen() {
  const unreadAlerts = useUnreadAlertCount();

  return (
    <DevMenuTrigger>
      <MapHomeView
        unreadAlerts={unreadAlerts}
        onOpenNotifications={() => router.push('/notifications')}
        onOpenSettings={() => router.push('/settings')}
        onAddWatch={() => router.push('/watch/my-watches')}
        onCall={(watchId) => router.push({ pathname: '/call', params: { watchId } })}
        onMessage={() => router.navigate('/messages')}
        onHistory={(watchId) => router.push({ pathname: '/watch/history', params: { watchId } })}
      />
    </DevMenuTrigger>
  );
}
