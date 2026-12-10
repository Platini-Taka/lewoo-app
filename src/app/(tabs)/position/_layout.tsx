import { Stack } from 'expo-router';

import { usePlatformTokens } from '@/shared/theme';

/** Position tab: map, trips and zones (the Position tab stays active on all three). */
export default function PositionLayout() {
  const tokens = usePlatformTokens();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: tokens.background } }} />;
}
