import { router } from 'expo-router';

import { useOnboardingProgress, useWatchSetup } from '@/features/auth';
import { LinkWatchStep } from '@/features/watches';

export default function LinkWatchScreen() {
  const progress = useOnboardingProgress('link-watch');
  const { watchLinked } = useWatchSetup();

  return (
    <LinkWatchStep
      {...progress}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/prepare-watch'))}
      onLinked={(link) => {
        watchLinked(link.linkId, link.firstPositionAt);
        router.push('/child-profile');
      }}
      onUnknownWatch={() => router.push('/watch/link-error')}
    />
  );
}
