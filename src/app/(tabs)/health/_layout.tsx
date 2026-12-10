import { Stack } from 'expo-router';

import { usePlatformTokens } from '@/shared/theme';

/** Health tab: home, then the screens opened from it (health alerts). */
export default function HealthLayout() {
  const tokens = usePlatformTokens();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: tokens.background } }} />;
}
