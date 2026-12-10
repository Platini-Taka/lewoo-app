import { router } from 'expo-router';

import { LinkErrorView } from '@/features/watches';

export default function LinkErrorScreen() {
  return (
    <LinkErrorView
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/link-watch'))}
      onRetryScan={() => (router.canGoBack() ? router.back() : router.replace('/link-watch'))}
      onEnterCode={() => router.replace({ pathname: '/link-watch', params: { focus: 'code' } })}
      onContactSupport={() => router.push('/settings/help')}
    />
  );
}
