import { router } from 'expo-router';

import { useCurrentMember } from '@/features/access';
import { WatchView } from '@/features/watches';

export default function WatchScreen() {
  const member = useCurrentMember();

  return (
    <WatchView
      canManage={member?.rights.manageWatch}
      onOpenActivity={() => router.push('/watch/activity')}
      onOpenSettings={() => router.push('/settings')}
      onOpenDiagnostic={(watchId) => router.push({ pathname: '/watch/offline', params: { watchId } })}
      onAddWatch={() => router.push('/prepare-watch')}
    />
  );
}
