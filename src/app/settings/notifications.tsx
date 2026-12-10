import { router } from 'expo-router';

import { NotificationPrefsView } from '@/features/alerts';

export default function NotificationPrefsScreen() {
  return <NotificationPrefsView onBack={() => (router.canGoBack() ? router.back() : router.replace('/settings'))} />;
}
