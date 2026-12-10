import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { SignInForm } from '@/features/auth';
import { spacing, usePlatformTokens } from '@/shared/theme';
import { AppText, Button, FormScreen, TextDivider, TextLink } from '@/shared/ui';

export default function SignInScreen() {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const social = tokens.socialSignIn;

  return (
    <FormScreen onBack={() => (router.canGoBack() ? router.back() : router.replace('/welcome'))}>
      <View style={styles.heading}>
        <AppText variant={tokens.header.titleVariant} accessibilityRole="header">
          {t('signIn.title')}
        </AppText>
        <AppText color="textSecondary">{t('signIn.subtitle')}</AppText>
      </View>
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
  heading: { gap: 6 },
  footer: {
    marginTop: 'auto',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: spacing.xs,
  },
});
