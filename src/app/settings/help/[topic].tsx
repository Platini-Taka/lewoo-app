import { router, useLocalSearchParams } from 'expo-router';

import { HelpArticleView } from '@/features/watches';

export default function HelpArticleScreen() {
  const { topic } = useLocalSearchParams<{ topic?: string }>();
  return (
    <HelpArticleView
      topic={topic}
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/settings/help'))}
      onContactSupport={() => router.replace('/settings/help')}
    />
  );
}
