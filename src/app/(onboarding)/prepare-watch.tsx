import { router } from 'expo-router';

import { useAuthState, useOnboardingProgress, useWatchSetup } from '@/features/auth';
import { PrepareWatchStep } from '@/features/watches';

export default function PrepareWatchScreen() {
  const progress = useOnboardingProgress('prepare-watch');
  const { draft } = useAuthState();
  const { watchPrepared } = useWatchSetup();

  return (
    <PrepareWatchStep
      {...progress}
      initialOperator={draft.operator}
      // First step after the account exists: back only if a screen of this flow is below.
      onBack={router.canGoBack() ? () => router.back() : undefined}
      onReady={(operator) => {
        watchPrepared(operator);
        router.push('/link-watch');
      }}
    />
  );
}
