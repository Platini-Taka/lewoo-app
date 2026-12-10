import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { MissingWatchState, useWatch, type Watch } from '@/features/watches';
import { useErrorText } from '@/shared/i18n';
import type { HealthMetric } from '@/shared/lib/schemas';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  Chip,
  ErrorState,
  Field,
  FormError,
  FormScreen,
  Icon,
  LoadingState,
  ScreenHeading,
  Toggle,
} from '@/shared/ui';

import { useHealthAlertSettings, useSaveHealthAlertSettings } from '../hooks';
import { HEALTH_ALERT_KINDS, healthAlertsFormSchema, parseThreshold } from '../schemas';
import type { HealthAlertKind, HealthAlertSettings, HealthAlertsFormInput } from '../types';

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
        <Icon name="warning-outline" size={18} color="warning" />
        <AppText variant="caption" color="warning" style={styles.flex}>
          {t('healthAlerts.warning')}
        </AppText>
      </View>

      <Card padding="none">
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
                    <Field
                      label={t('healthAlerts.threshold', { unit: t(`units.${ALERT_METRIC[kind].unit}`) })}
                      value={field.value}
                      onChangeText={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="—"
                      keyboardType="decimal-pad"
                      error={fieldError(fieldState.error?.message)}
                      maxLength={6}
                    />
                  )}
                />
              ) : null}
            </View>
          );
        })}
      </Card>

      <View style={styles.channels}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('healthAlerts.channels')}
        </AppText>
        <View style={styles.chips}>
          <Controller
            control={control}
            name="notification"
            render={({ field }) => (
              <Chip label={t('healthAlerts.notification')} selected={field.value} onPress={() => field.onChange(!field.value)} />
            )}
          />
          <Controller
            control={control}
            name="sms"
            render={({ field }) => <Chip label={t('healthAlerts.sms')} selected={field.value} onPress={() => field.onChange(!field.value)} />}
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

const styles = StyleSheet.create({
  flex: { flex: 1 },
  warning: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.warningBackground,
  },
  rule: { gap: spacing.sm, padding: spacing.lg },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  ruleHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  channels: { gap: spacing.sm },
  chips: { flexDirection: 'row', gap: spacing.sm },
});
