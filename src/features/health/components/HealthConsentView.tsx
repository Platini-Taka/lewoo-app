import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { MissingWatchState, useWatch } from '@/features/watches';
import { useErrorText } from '@/shared/i18n';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Checkbox,
  ErrorState,
  FormError,
  FormScreen,
  Icon,
  LoadingState,
  ScreenHeading,
  TextLink,
  type IconName,
} from '@/shared/ui';

import { useSetHealthConsent } from '../hooks';

export interface HealthConsentViewProps {
  watchId: string | undefined;
  /** After "Activate" or "Later": the answer is recorded first. */
  onDone: () => void;
  onOpenPrivacy: () => void;
  onBack?: () => void;
}

const POINTS: readonly { key: 'private' | 'erasable' | 'indicative'; icon: IconName }[] = [
  { key: 'private', icon: 'lock-closed-outline' },
  { key: 'erasable', icon: 'trash-outline' },
  { key: 'indicative', icon: 'information-circle-outline' },
];

/**
 * Health tracking consent, asked after the child profile (sign-up) or from the Health tab.
 * Location and SOS work the same without it.
 */
export function HealthConsentView({ watchId, onDone, onOpenPrivacy, onBack }: HealthConsentViewProps) {
  const { t } = useTranslation();
  const { serverError, fieldError } = useErrorText();
  const watch = useWatch(watchId);
  const setConsent = useSetHealthConsent();
  const [accepted, setAccepted] = useState(false);
  const [showError, setShowError] = useState(false);

  if (!watchId || watch.isPending || watch.isError || !watch.data) {
    let state;
    if (!watchId) state = <MissingWatchState />;
    else if (watch.isPending) state = <LoadingState />;
    else state = <ErrorState onRetry={() => void watch.refetch()} />;
    return <FormScreen onBack={onBack}>{state}</FormScreen>;
  }

  const answer = (granted: boolean) => {
    if (granted && !accepted) {
      setShowError(true);
      return;
    }
    setConsent.mutate({ watchId, granted }, { onSuccess: onDone });
  };

  return (
    <FormScreen
      onBack={onBack}
      footer={
        <View style={styles.footer}>
          <FormError message={serverError(setConsent.error)} />
          <Button
            label={t('healthConsent.activate')}
            onPress={() => answer(true)}
            loading={setConsent.isPending && setConsent.variables.granted}
          />
          <Button
            label={t('healthConsent.later')}
            variant="outline"
            onPress={() => answer(false)}
            disabled={setConsent.isPending}
          />
          <AppText variant="small" color="textSecondary" align="center">
            {t('healthConsent.note')}
          </AppText>
        </View>
      }
    >
      <View style={styles.hero}>
        <Icon name="heart-outline" size={40} color="primary" />
      </View>
      <ScreenHeading title={t('healthConsent.title', { name: watch.data.childName })} subtitle={t('healthConsent.intro')} />

      <View style={styles.points}>
        {POINTS.map((point) => (
          <View key={point.key} style={styles.point} accessible>
            <View style={styles.pointIcon}>
              <Icon name={point.icon} size={20} color="primary" />
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong" color="text">
                {t(`healthConsent.${point.key}.title`)}
              </AppText>
              <AppText variant="caption" color="textSecondary">
                {t(`healthConsent.${point.key}.text`)}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      <Checkbox
        checked={accepted}
        onChange={(checked) => {
          setAccepted(checked);
          if (checked) setShowError(false);
        }}
        label={t('healthConsent.accept')}
        error={showError ? fieldError('validation.consentRequired') : undefined}
      />
      <TextLink label={t('healthConsent.privacyLink')} onPress={onOpenPrivacy} />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignSelf: 'center',
    width: 84,
    height: 84,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  points: { gap: spacing.md },
  point: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  pointIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  flex: { flex: 1 },
  footer: { gap: spacing.sm },
});
