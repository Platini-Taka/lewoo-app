import { Stack } from 'expo-router';

import { usePlatformTokens } from '@/shared/theme';

export default function OnboardingLayout() {
  const tokens = usePlatformTokens();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: tokens.background } }} />;
}
