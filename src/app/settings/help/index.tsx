import { router } from 'expo-router';

import { HelpView } from '@/features/watches';

export default function HelpScreen() {
  return (
    <HelpView
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/settings'))}
      onOfflineWatch={() => router.push('/watch/offline')}
      onLinkWatch={() => router.push('/prepare-watch')}
      onArticle={(topic) => router.push({ pathname: '/settings/help/[topic]', params: { topic } })}
    />
  );
}
