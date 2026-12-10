import { router } from 'expo-router';

import { PrivacyView } from '@/features/access';

export default function PrivacyScreen() {
  return <PrivacyView onBack={() => (router.canGoBack() ? router.back() : router.replace('/settings'))} />;
}
