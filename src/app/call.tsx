import { router, useLocalSearchParams } from 'expo-router';

import { useSelectedWatch, VideoCallView } from '@/features/watches';

export default function CallScreen() {
  const params = useLocalSearchParams<{ watchId?: string }>();
  const { watch } = useSelectedWatch();

  return (
    <VideoCallView
      watchId={params.watchId ?? watch?.id}
      onHangUp={() => (router.canGoBack() ? router.back() : router.replace('/position'))}
    />
  );
}
