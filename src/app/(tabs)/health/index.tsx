import { router } from 'expo-router';

import { useUnreadAlertCount } from '@/features/alerts';
import { HealthHomeView } from '@/features/health';

export default function HealthScreen() {
  const unreadAlerts = useUnreadAlertCount();

  return (
    <HealthHomeView
      unreadAlerts={unreadAlerts}
      onOpenNotifications={() => router.push('/notifications')}
      onOpenSettings={() => router.push('/settings')}
      onAddWatch={() => router.push('/watch/my-watches')}
      onEnableTracking={() => router.push('/health-consent')}
      onOpenAlerts={() => router.push('/health/alerts')}
    />
  );
}
