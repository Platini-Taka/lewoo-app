import { router } from 'expo-router';

import { SettingsView } from '@/features/access';

export default function SettingsScreen() {
  return (
    <SettingsView
      onBack={() => (router.canGoBack() ? router.back() : router.replace('/map'))}
      onSecurity={() => router.push('/settings/security')}
      onAdults={() => router.navigate('/family')}
      onMyWatches={() => router.push('/watch/my-watches')}
      onNotifications={() => router.push('/settings/notifications')}
      onSubscription={() => router.push('/settings/subscription')}
      onPrivacy={() => router.push('/settings/privacy')}
      onHelp={() => router.push('/settings/help')}
    />
  );
}
