import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WelcomeIllustration } from '@/features/auth';
import { DevMenuTrigger } from '@/shared/dev/DevMenuTrigger';
import { spacing, usePlatformTokens } from '@/shared/theme';
import { AppLogo, AppText, Button, LanguageSwitch } from '@/shared/ui';

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: tokens.background }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.top}>
          {/* Long press on the logo: developer menu (development builds only). */}
          <DevMenuTrigger fill={false}>
            <AppLogo />
          </DevMenuTrigger>
          <LanguageSwitch />
        </View>
        <WelcomeIllustration />
        <View style={styles.text}>
          <AppText variant={tokens.header.titleVariant} accessibilityRole="header">
            {t('welcome.title')}
          </AppText>
          <AppText color="textSecondary">{t('welcome.subtitle')}</AppText>
        </View>
        <View style={styles.actions}>
          <Button label={t('welcome.createAccount')} onPress={() => router.push('/sign-up')} />
          <Button
            label={t('welcome.haveAccount')}
            variant="outline"
            onPress={() => router.push('/sign-in')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, gap: 22, paddingHorizontal: spacing.xxl, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  text: { gap: 10 },
  actions: { marginTop: 'auto', gap: 10 },
});
