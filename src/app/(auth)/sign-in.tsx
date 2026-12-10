import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { SignInForm } from '@/features/auth';
import { spacing, usePlatformTokens } from '@/shared/theme';
import { AppText, Button, FormScreen, ScreenHeading, StatusBanner, TextDivider, TextLink } from '@/shared/ui';

export default function SignInScreen() {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const social = tokens.socialSignIn;
  const { reset } = useLocalSearchParams<{ reset?: string }>();

  return (
    <FormScreen onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}>
      <ScreenHeading title={t('signIn.title')} subtitle={t('signIn.subtitle')} />
      {reset === 'done' ? <StatusBanner tone="safe" message={t('forgotPassword.success')} /> : null}
      <SignInForm onForgotPassword={() => router.push('/forgot-password')} />
      <TextDivider label={t('common.or')} />
      {/* Third-party sign-in: shown as in the mockups, no effect in this phase. */}
      <Button
        label={t(`signIn.social.${social.provider}`)}
        icon={social.icon}
        variant="outline"
        accessibilityHint={t('signIn.socialUnavailable')}
      />
      <View style={styles.footer}>
        <AppText color="textSecondary">{t('signIn.noAccount')}</AppText>
        <TextLink label={t('signIn.createAccount')} onPress={() => router.push('/sign-up')} />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  footer: {
    marginTop: 'auto',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: spacing.xs,
  },
});
