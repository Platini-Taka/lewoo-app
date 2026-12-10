import { router } from 'expo-router';

import { useAuthState, useOnboardingProgress, useWatchSetup } from '@/features/auth';
import { ChildProfileStep } from '@/features/watches';

export default function ChildProfileScreen() {
  const progress = useOnboardingProgress('child-profile');
  const { draft } = useAuthState();
  const { onboardingCompleted } = useWatchSetup();

  return (
    <ChildProfileStep
      {...progress}
      linkId={draft.linkId}
      operator={draft.operator}
      firstPositionAt={draft.firstPositionAt}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/link-watch'))}
      onLinkWatch={() => router.replace('/link-watch')}
      // The new watch is already selected (useCreateWatch): open the map on the child.
      onCreated={() => {
        onboardingCompleted();
        router.replace('/map');
      }}
    />
  );
}
