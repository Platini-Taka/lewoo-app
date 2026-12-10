import { router } from 'expo-router';

import { SubscriptionView } from '@/features/auth';

export default function SubscriptionScreen() {
  return <SubscriptionView onBack={() => (router.canGoBack() ? router.back() : router.replace('/settings'))} />;
}
