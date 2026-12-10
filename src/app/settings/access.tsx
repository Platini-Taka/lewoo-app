import { router } from 'expo-router';

import { AppAccessView } from '@/features/access';

export default function AppAccessScreen() {
  return (
    <AppAccessView
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/settings'))}
      onInvite={() => router.push('/settings/invite')}
    />
  );
}
