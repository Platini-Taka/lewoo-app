import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { MissingWatchState, useWatch } from '@/features/watches';
import { useErrorText } from '@/shared/i18n';
import { colors, healthColors, metricColors, spacing } from '@/shared/theme';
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
import { HealthText } from './HealthUi';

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
        <Ionicons name="heart" size={40} color={metricColors.heart.strong} accessible={false} />
      </View>
      <ScreenHeading title={t('healthConsent.title', { name: watch.data.childName })} subtitle={t('healthConsent.intro')} />

      <View style={styles.points}>
        {POINTS.map((point) => (
          <View key={point.key} style={styles.point} accessible>
            <View style={styles.pointIcon}>
              <Icon name={point.icon} size={18} color="primary" />
            </View>
            <View style={styles.flex}>
              <HealthText size={15} weight="bold">
                {t(`healthConsent.${point.key}.title`)}
              </HealthText>
              <HealthText size={13} color={healthColors.muted} lineHeight={18}>
                {t(`healthConsent.${point.key}.text`)}
              </HealthText>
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
    backgroundColor: metricColors.heart.soft,
  },
  points: {
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: healthColors.surface,
    shadowColor: healthColors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  point: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  pointIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  flex: { flex: 1 },
  footer: { gap: spacing.sm },
});
