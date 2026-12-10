import { router } from 'expo-router';

import { useCurrentMember } from '@/features/access';
import { MyWatchesView, useSelectWatch } from '@/features/watches';

export default function MyWatchesScreen() {
  const member = useCurrentMember();
  const selectWatch = useSelectWatch();

  return (
    <MyWatchesView
      isAdmin={member ? member.role === 'admin' : undefined}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/watch'))}
      onOpenWatch={(watch) => {
        selectWatch(watch.id);
        router.push(watch.online ? '/watch' : { pathname: '/watch/offline', params: { watchId: watch.id } });
      }}
      onAddWatch={() => router.push('/prepare-watch')}
    />
  );
}
