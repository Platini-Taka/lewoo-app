import { router } from 'expo-router';

import { NotificationsView, type Alert } from '@/features/alerts';
import { useSelectWatch } from '@/features/watches';

export default function NotificationsScreen() {
  const selectWatch = useSelectWatch();

  const open = (alert: Alert) => {
    selectWatch(alert.watchId);
    switch (alert.type) {
      case 'sos':
        router.push({ pathname: '/sos/[alertId]', params: { alertId: alert.id } });
        break;
      case 'offline':
        router.push({ pathname: '/watch/offline', params: { watchId: alert.watchId } });
        break;
      case 'message':
        router.navigate('/messages');
        break;
      case 'geofence_enter':
      case 'geofence_exit':
        router.navigate('/position/zones');
        break;
      case 'low_battery':
        router.navigate('/watch');
        break;
    }
  };

  return <NotificationsView onBack={() => (router.canGoBack() ? router.back() : router.replace('/health'))} onOpen={open} />;
}
