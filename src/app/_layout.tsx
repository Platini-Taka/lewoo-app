import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { QueryClientProvider } from '@tanstack/react-query';
import { DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useOpenActiveSos } from '@/features/alerts';
import { useAuthHydrated, useAuthRedirect } from '@/features/auth';
import { i18n } from '@/shared/i18n';
import { createQueryClient } from '@/shared/lib/queryClient';
import { colors, devicePlatform, getPlatformTokens } from '@/shared/theme';

void SplashScreen.preventAutoHideAsync();

const tokens = getPlatformTokens(devicePlatform);

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: tokens.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
  },
};

/** Waiting screen while the font loads (the native splash covers it on devices). */
function FontLoadingScreen() {
  const { t } = useTranslation();
  return (
    <View style={styles.loading} accessible accessibilityRole="progressbar" accessibilityLabel={t('app.loading')}>
      <ActivityIndicator size="large" color={colors.onPrimary} />
    </View>
  );
}

/** Routes, kept on the screens allowed by the session (welcome, onboarding step reached, or the app). */
function RootNavigator() {
  useAuthRedirect();
  useOpenActiveSos();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: tokens.background } }}>
      <Stack.Screen name="dev" options={{ presentation: 'modal' }} />
      <Stack.Screen name="sos/[alertId]" options={{ presentation: 'fullScreenModal' }} />
      <Stack.Screen name="call" options={{ presentation: 'fullScreenModal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });
  const [queryClient] = useState(createQueryClient);
  const authHydrated = useAuthHydrated();
  // A font error must not block the app: it falls back to the system font.
  // The stored session is read first, so the first screen shown is already the right one.
  const ready = (fontsLoaded || fontError != null) && authHydrated;

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  return (
    <I18nextProvider i18n={i18n}>
      {ready ? (
        <QueryClientProvider client={queryClient}>
          <ThemeProvider value={navigationTheme}>
            <StatusBar style="dark" />
            <RootNavigator />
          </ThemeProvider>
        </QueryClientProvider>
      ) : (
        <FontLoadingScreen />
      )}
    </I18nextProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
});
