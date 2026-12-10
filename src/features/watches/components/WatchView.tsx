import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useErrorText, useTimeText } from '@/shared/i18n';
import { formatTimeOfDay, weekdayShort } from '@/shared/lib/dates';
import { formatPercent } from '@/shared/lib/formatting';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FormError,
  IconButton,
  ListRow,
  LoadingState,
  SegmentedControl,
  StatusBanner,
  TabScreen,
  TextLink,
  Toggle,
} from '@/shared/ui';

import { useSelectWatch, useSelectedWatch, useUpdateWatchSettings, useWatchCommand } from '../hooks';
import type { LocationInterval, Watch, WatchCommand, WatchSettings } from '../types';

import { ChildSwitcher } from './ChildSwitcher';

export interface WatchViewProps {
  /** Account rights of the signed-in adult (settings and remote actions). undefined while loading. */
  canManage: boolean | undefined;
  onOpenActivity: () => void;
  onOpenSettings: () => void;
  onOpenDiagnostic: (watchId: string) => void;
  onAddWatch: () => void;
}

const INTERVALS: readonly LocationInterval[] = [1, 10, 60];
const RECOMMENDED_INTERVAL: LocationInterval = 10;
const WEEKDAYS = [1, 2, 3, 4, 5];

/** Watch tab: status, location frequency, modes and remote actions. */
export function WatchView({ canManage, onOpenActivity, onOpenSettings, onOpenDiagnostic, onAddWatch }: WatchViewProps) {
  const { t } = useTranslation();
  const selected = useSelectedWatch();
  const selectWatch = useSelectWatch();

  let body;
  if (selected.isPending) body = <LoadingState />;
  else if (selected.isError) body = <ErrorState onRetry={() => void selected.refetch()} />;
  else if (!selected.watch) {
    body = (
      <EmptyState
        title={t('map.noWatchTitle')}
        message={t('map.noWatchMessage')}
        icon="watch-outline"
        action={{ label: t('myWatches.add'), onPress: onAddWatch }}
      />
    );
  } else {
    body = (
      <>
        {selected.watches.length > 1 ? (
          <ChildSwitcher watches={selected.watches} selectedId={selected.watch.id} onSelect={selectWatch} />
        ) : null}
        <WatchSettingsPanel
          key={selected.watch.id}
          watch={selected.watch}
          canManage={canManage === true}
          onOpenDiagnostic={() => onOpenDiagnostic(selected.watch?.id ?? '')}
        />
      </>
    );
  }

  return (
    <TabScreen
      title={t('tabs.watch')}
      onRefresh={() => void selected.refetch()}
      actions={
        <>
          <IconButton icon="walk-outline" accessibilityLabel={t('watchTab.activity')} onPress={onOpenActivity} />
          <IconButton icon="settings-outline" accessibilityLabel={t('watchTab.settings')} onPress={onOpenSettings} />
        </>
      }
    >
      {body}
    </TabScreen>
  );
}

function WatchSettingsPanel({
  watch,
  canManage,
  onOpenDiagnostic,
}: {
  watch: Watch;
  canManage: boolean;
  onOpenDiagnostic: () => void;
}) {
  const { t, i18n } = useTranslation();
  const { clock } = useTimeText();
  const { serverError } = useErrorText();
  const update = useUpdateWatchSettings();
  const command = useWatchCommand();
  const [sent, setSent] = useState<WatchCommand | null>(null);
  const [confirmOff, setConfirmOff] = useState(false);
  const { settings } = watch;
  const language = i18n.language;
  const battery = formatPercent(watch.battery, language);
  const lowBattery = watch.battery <= 20;

  const patch = (value: Partial<WatchSettings>) => update.mutate({ watchId: watch.id, patch: value });
  const send = (value: WatchCommand) =>
    command.mutate(
      { watchId: watch.id, command: value },
      {
        onSuccess: () => setSent(value),
        onSettled: () => setConfirmOff(false),
      },
    );

  const days = (list: readonly number[]) =>
    list.length === 5 && WEEKDAYS.every((day) => list.includes(day))
      ? t('watchTab.weekdays')
      : list.length === 7
        ? t('watchTab.everyDay')
        : list.map((day) => weekdayShort(day, language)).join(', ');
  const range = (from: string, to: string) => `${formatTimeOfDay(from, language)}–${formatTimeOfDay(to, language)}`;
  const classDetail = `${days(settings.classMode.days)} · ${settings.classMode.periods.map((period) => range(period.from, period.to)).join(', ')}`;
  const alarm = settings.alarms[0];
  const editable = canManage && !update.isPending;
  const network = t(`call.networks.${watch.network.type}`);
  const status = watch.online
    ? t('watchTab.online', { network, time: clock(watch.lastSeenAt) })
    : t('watchTab.offline', { time: clock(watch.lastSeenAt) });

  return (
    <>
      <View style={styles.hero} accessible accessibilityLabel={`${t('watchTab.watchOf', { name: watch.childName })}, ${status}, ${t('myWatches.battery', { value: battery })}`}>
        <AppText variant="headline" color="onPrimary">
          {t('watchTab.watchOf', { name: watch.childName })}
        </AppText>
        <AppText variant="caption" color="onPrimarySoft">
          {status}
        </AppText>
        <View style={styles.batteryRow}>
          <View style={styles.batteryTrack}>
            <View
              style={[
                styles.batteryFill,
                { width: `${watch.battery}%`, backgroundColor: lowBattery ? colors.watchHeart : colors.safeBright },
              ]}
            />
          </View>
          <AppText variant="label" color="onPrimary">
            {battery}
          </AppText>
        </View>
      </View>

      {!watch.online ? (
        <StatusBanner tone="warning" message={t('watchTab.offlineBanner', { name: watch.childName })} />
      ) : null}
      {!canManage ? <StatusBanner tone="info" message={t('watchTab.readOnly')} /> : null}

      <View style={styles.section}>
        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('watchTab.frequency')}
        </AppText>
        <SegmentedControl
          options={INTERVALS.map((value) => ({ value: String(value), label: t(`watchTab.intervals.${value}`) }))}
          value={String(settings.locationIntervalMin)}
          onChange={(value) => {
            const interval = INTERVALS.find((item) => String(item) === value);
            if (editable && interval) patch({ locationIntervalMin: interval });
          }}
          accessibilityLabel={t('watchTab.frequency')}
        />
        <AppText variant="small" color={settings.locationIntervalMin === 1 ? 'warning' : 'textSecondary'}>
          {settings.locationIntervalMin === RECOMMENDED_INTERVAL
            ? t('watchTab.recommended')
            : settings.locationIntervalMin === 1
              ? t('watchTab.batteryWarning')
              : t('watchTab.hourly')}
        </AppText>
      </View>

      <Card padding="none" style={styles.toggles}>
        <ListRow
          title={t('watchTab.classMode')}
          subtitle={classDetail}
          showChevron={false}
          divider
          trailing={
            <Toggle
              value={settings.classMode.enabled}
              onValueChange={(enabled) => patch({ classMode: { ...settings.classMode, enabled } })}
              accessibilityLabel={t('watchTab.classMode')}
              disabled={!editable}
            />
          }
        />
        <ListRow
          title={t('watchTab.nightMode')}
          subtitle={t('watchTab.nightDetail', { range: range(settings.nightMode.from, settings.nightMode.to) })}
          showChevron={false}
          divider
          trailing={
            <Toggle
              value={settings.nightMode.enabled}
              onValueChange={(enabled) => patch({ nightMode: { ...settings.nightMode, enabled } })}
              accessibilityLabel={t('watchTab.nightMode')}
              disabled={!editable}
            />
          }
        />
        <ListRow
          title={t('watchTab.alarm')}
          subtitle={
            alarm
              ? t('watchTab.alarmDetail', { days: days(alarm.days), time: formatTimeOfDay(alarm.time, language) })
              : t('watchTab.noAlarm')
          }
          showChevron={false}
          trailing={
            <Toggle
              value={alarm?.enabled ?? false}
              onValueChange={(enabled) =>
                patch({ alarms: settings.alarms.map((item, index) => (index === 0 ? { ...item, enabled } : item)) })
              }
              accessibilityLabel={t('watchTab.alarm')}
              disabled={!editable || !alarm}
            />
          }
        />
      </Card>
      <FormError message={serverError(update.error)} />

      {sent ? <StatusBanner tone="safe" message={t(`watchTab.sent.${sent}`, { name: watch.childName })} /> : null}
      <FormError message={serverError(command.error)} />
      <View style={styles.actions}>
        <Button
          label={t('watchTab.ring')}
          icon="musical-notes-outline"
          variant="secondary"
          fullWidth={false}
          style={styles.flex}
          onPress={() => send('ring')}
          disabled={!watch.online || !canManage}
          loading={command.isPending && command.variables?.command === 'ring'}
        />
        <Button
          label={t('watchTab.photo')}
          icon="camera-outline"
          variant="secondary"
          fullWidth={false}
          style={styles.flex}
          onPress={() => send('take_photo')}
          disabled={!watch.online || !canManage || !watch.capabilities.remotePhoto}
          loading={command.isPending && command.variables?.command === 'take_photo'}
          accessibilityHint={t('watchTab.photoHint', { name: watch.childName })}
        />
      </View>
      <AppText variant="small" color="textSecondary">
        {t('watchTab.visibleNote', { name: watch.childName })}
      </AppText>
      <TextLink label={t('watchTab.diagnostic')} onPress={onOpenDiagnostic} />
      <Button
        label={t('watchTab.powerOff')}
        icon="power-outline"
        variant="danger"
        onPress={() => setConfirmOff(true)}
        disabled={!watch.online || !canManage}
      />

      <ConfirmDialog
        visible={confirmOff}
        tone="danger"
        title={t('watchTab.powerOffTitle', { name: watch.childName })}
        message={t('watchTab.powerOffMessage', { name: watch.childName })}
        confirmLabel={t('watchTab.powerOffConfirm')}
        cancelLabel={t('common.cancel')}
        loading={command.isPending}
        onCancel={() => setConfirmOff(false)}
        onConfirm={() => send('power_off')}
      />
    </>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.xs, padding: spacing.xl, borderRadius: radius.card, backgroundColor: colors.primary },
  batteryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  batteryTrack: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.primaryDark, overflow: 'hidden' },
  batteryFill: { height: 8, borderRadius: 4 },
  section: { gap: spacing.sm },
  toggles: { paddingHorizontal: spacing.lg },
  actions: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
});
