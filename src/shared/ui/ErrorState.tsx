import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { Icon } from './Icon';

export interface ErrorStateProps {
  /** Defaults to a generic "couldn't load" title. */
  title?: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

/** Shown when a query fails. Orange, not red: red is reserved for SOS. */
export function ErrorState({ title, message, onRetry, retrying = false }: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.container} accessibilityRole="alert">
      <View style={styles.iconCircle}>
        <Icon name="cloud-offline-outline" size={28} color="warning" />
      </View>
      <AppText variant="subtitle" align="center" accessibilityRole="header">
        {title ?? t('states.errorTitle')}
      </AppText>
      <AppText variant="body" color="textSecondary" align="center">
        {message ?? t('states.errorMessage')}
      </AppText>
      {onRetry ? (
        <Button
          label={t('common.retry')}
          onPress={onRetry}
          loading={retrying}
          variant="secondary"
          icon="refresh"
          fullWidth={false}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xxl,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.warningBackground,
    marginBottom: spacing.xs,
  },
});
