import { router, useLocalSearchParams } from 'expo-router';

import { useOnboardingProgress, useWatchSetup } from '@/features/auth';
import { LinkWatchStep } from '@/features/watches';

export default function LinkWatchScreen() {
  const { focus } = useLocalSearchParams<{ focus?: string }>();
  const progress = useOnboardingProgress('link-watch');
  const { watchLinked } = useWatchSetup();

  return (
    <LinkWatchStep
      {...progress}
      focusCode={focus === 'code'}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/prepare-watch'))}
      onLinked={(link) => {
        watchLinked(link.linkId, link.firstPositionAt);
        router.push('/child-profile');
      }}
      onUnknownWatch={() => router.push('/watch/link-error')}
    />
  );
}
