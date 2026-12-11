import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { MissingWatchState, useWatch, type Watch } from '@/features/watches';
import { useErrorText } from '@/shared/i18n';
import type { HealthMetric } from '@/shared/lib/schemas';
import { fontFamily, healthColors, spacing, withAlpha } from '@/shared/theme';
import { AppText, Button, ErrorState, FormError, FormScreen, LoadingState, ScreenHeading, Toggle } from '@/shared/ui';

import { useHealthAlertSettings, useSaveHealthAlertSettings } from '../hooks';
import { HEALTH_ALERT_KINDS, healthAlertsFormSchema, parseThreshold } from '../schemas';
import type { HealthAlertKind, HealthAlertSettings, HealthAlertsFormInput } from '../types';
import { HealthText } from './HealthUi';

export interface HealthAlertsViewProps {
  watchId: string | undefined;
  onBack: () => void;
  onSaved: () => void;
}

/** Measure each alert needs, and its unit. */
const ALERT_METRIC: Record<HealthAlertKind, { metric: HealthMetric; unit: 'bpm' | 'celsius' | 'percent' }> = {
  heartHigh: { metric: 'heart', unit: 'bpm' },
  temperatureHigh: { metric: 'temperature', unit: 'celsius' },
  oxygenLow: { metric: 'oxygen', unit: 'percent' },
};

/** Health alerts: all off by default, each with a threshold the parent chooses (never pre-filled). */
export function HealthAlertsView({ watchId, onBack, onSaved }: HealthAlertsViewProps) {
  const watch = useWatch(watchId);
  const settings = useHealthAlertSettings(watchId);

  let body;
  if (!watchId) body = <MissingWatchState />;
  else if (watch.isPending || settings.isPending) body = <LoadingState />;
  else if (watch.isError || settings.isError || !watch.data) {
    body = (
      <ErrorState
        onRetry={() => {
          void watch.refetch();
          void settings.refetch();
        }}
      />
    );
  } else {
    return <AlertsForm key={watchId} watch={watch.data} settings={settings.data} onBack={onBack} onSaved={onSaved} />;
  }

  return <FormScreen onBack={onBack}>{body}</FormScreen>;
}

function toForm(settings: HealthAlertSettings): HealthAlertsFormInput {
  const rule = (kind: HealthAlertKind) => ({
    enabled: settings.rules[kind].enabled,
    threshold: settings.rules[kind].threshold === null ? '' : String(settings.rules[kind].threshold),
  });
  return {
    heartHigh: rule('heartHigh'),
    temperatureHigh: rule('temperatureHigh'),
    oxygenLow: rule('oxygenLow'),
    notification: settings.channels.notification,
    sms: settings.channels.sms,
  };
}

function AlertsForm({
  watch,
  settings,
  onBack,
  onSaved,
}: {
  watch: Watch;
  settings: HealthAlertSettings;
  onBack: () => void;
  onSaved: () => void;
}) {
  const { t } = useTranslation();
  const { fieldError, serverError } = useErrorText();
  const save = useSaveHealthAlertSettings();
  const { control, handleSubmit, formState } = useForm<HealthAlertsFormInput>({
    resolver: zodResolver(healthAlertsFormSchema),
    defaultValues: toForm(settings),
  });
  const measured = (kind: HealthAlertKind) => watch.capabilities.healthMetrics.includes(ALERT_METRIC[kind].metric);

  const submit = handleSubmit((form) => {
    const rule = (kind: HealthAlertKind) => ({
      // An alert the watch cannot measure stays off.
      enabled: measured(kind) && form[kind].enabled,
      threshold: parseThreshold(form[kind].threshold),
    });
    save.mutate(
      {
        watchId: watch.id,
        rules: { heartHigh: rule('heartHigh'), temperatureHigh: rule('temperatureHigh'), oxygenLow: rule('oxygenLow') },
        channels: { notification: form.notification, sms: form.sms },
      },
      { onSuccess: onSaved },
    );
  });

  return (
    <FormScreen
      onBack={onBack}
      footer={<Button label={t('healthAlerts.save')} onPress={() => void submit()} loading={save.isPending} />}
    >
      <ScreenHeading title={t('healthAlerts.title')} subtitle={t('healthAlerts.subtitle')} />

      <View style={styles.warning} accessible>
        <Ionicons name="warning-outline" size={18} color={healthColors.demoInk} accessible={false} />
        <HealthText size={13} color={healthColors.demoInk} lineHeight={19} style={styles.flex}>
          {t('healthAlerts.warning')}
        </HealthText>
      </View>

      <View style={styles.card}>
        {HEALTH_ALERT_KINDS.map((kind, index) => {
          const available = measured(kind);
          const title = t(`healthAlerts.${kind}.title`);
          return (
            <View key={kind} style={[styles.rule, index < HEALTH_ALERT_KINDS.length - 1 ? styles.divider : null]}>
              <View style={styles.ruleHead}>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong" color={available ? 'text' : 'textSecondary'}>
                    {title}
                  </AppText>
                  <AppText variant="small" color="textSecondary">
                    {available ? t(`healthAlerts.${kind}.hint`) : t('healthAlerts.notMeasured', { name: watch.childName })}
                  </AppText>
                </View>
                <Controller
                  control={control}
                  name={`${kind}.enabled`}
                  render={({ field }) => (
                    <Toggle
                      value={available && field.value}
                      onValueChange={field.onChange}
                      disabled={!available}
                      accessibilityLabel={title}
                    />
                  )}
                />
              </View>
              {available ? (
                <Controller
                  control={control}
                  name={`${kind}.threshold`}
                  render={({ field, fieldState }) => (
                    <ThresholdField
                      title={title}
                      unit={t(`units.${ALERT_METRIC[kind].unit}`)}
                      value={field.value}
                      onChangeText={field.onChange}
                      onBlur={field.onBlur}
                      error={fieldError(fieldState.error?.message)}
                    />
                  )}
                />
              ) : null}
            </View>
          );
        })}
      </View>

      <View style={styles.channels}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('healthAlerts.channels')}
        </AppText>
        <View style={styles.chips}>
          <Controller
            control={control}
            name="notification"
            render={({ field }) => (
              <ChannelChip
                label={t('healthAlerts.notification')}
                selected={field.value}
                onPress={() => field.onChange(!field.value)}
              />
            )}
          />
          <Controller
            control={control}
            name="sms"
            render={({ field }) => (
              <ChannelChip label={t('healthAlerts.sms')} selected={field.value} onPress={() => field.onChange(!field.value)} />
            )}
          />
        </View>
        {formState.errors.sms ? (
          <AppText variant="small" color="warning">
            {fieldError(formState.errors.sms.message)}
          </AppText>
        ) : null}
      </View>
      <FormError message={serverError(save.error)} />
    </FormScreen>
  );
}

/** "Seuil choisi par vous   —  bpm": dashed box, empty until the parent types a value. */
function ThresholdField({
  title,
  unit,
  value,
  onChangeText,
  onBlur,
  error,
}: {
  title: string;
  unit: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur: () => void;
  error: string | undefined;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.thresholdBlock}>
      <View style={[styles.threshold, error ? styles.thresholdError : null]}>
        <HealthText size={13} weight="semiBold" color={healthColors.muted} style={styles.flex}>
          {t('healthAlerts.thresholdLabel')}
        </HealthText>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          placeholder="—"
          placeholderTextColor={healthColors.faint}
          keyboardType="decimal-pad"
          maxLength={6}
          accessibilityLabel={t('healthAlerts.thresholdA11y', { title, unit })}
          style={styles.thresholdInput}
          maxFontSizeMultiplier={1.6}
        />
        <HealthText size={13} weight="bold" color={healthColors.muted}>
          {unit}
        </HealthText>
      </View>
      {error ? (
        <AppText variant="small" color="warning">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

/** "Notification" / "SMS": outlined pills, light indigo with an indigo border when chosen. */
function ChannelChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      hitSlop={{ top: 3, bottom: 3 }}
      style={[styles.channel, selected ? styles.channelOn : styles.channelOff]}
    >
      <HealthText size={14} weight={selected ? 'bold' : 'semiBold'} color={selected ? healthColors.brandDark : healthColors.ink}>
        {label}
      </HealthText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  warning: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: healthColors.demoBg,
  },
  card: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 2,
    backgroundColor: healthColors.surface,
    shadowColor: healthColors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  rule: { gap: 10, paddingVertical: 10 },
  divider: { borderBottomWidth: 1, borderBottomColor: healthColors.line },
  thresholdBlock: { gap: 4 },
  threshold: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: healthColors.unmeasuredBorder,
  },
  thresholdError: { borderColor: healthColors.watch },
  thresholdInput: {
    width: 64,
    paddingVertical: 8,
    textAlign: 'right',
    fontFamily: fontFamily.bold,
    fontSize: 15,
    color: healthColors.ink,
  },
  channel: { minHeight: 38, paddingHorizontal: 14, borderRadius: 19, justifyContent: 'center' },
  channelOn: { borderWidth: 2, borderColor: healthColors.brand, backgroundColor: withAlpha(healthColors.brand, 0.1) },
  channelOff: { borderWidth: 1.5, borderColor: healthColors.outline, backgroundColor: healthColors.surface },
  ruleHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  channels: { gap: spacing.sm },
  chips: { flexDirection: 'row', gap: spacing.sm },
});
