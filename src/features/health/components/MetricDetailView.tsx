import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSelectedWatch, useUpdateWatchSettings, type Watch } from '@/features/watches';
import { weekdayShort } from '@/shared/lib/dates';
import { healthColors, usePlatformTokens, withAlpha, type MetricKey } from '@/shared/theme';
import { EmptyState, ErrorState, LoadingState, Toggle } from '@/shared/ui';

import { useHealthFormat } from '../format';
import { useHealthConsent, useHealthSnapshot } from '../hooks';
import { RANGE_METRICS, SLEEP_AXIS_START_MIN } from '../rules';
import type { HealthSnapshot, Metric } from '../types';
import { BarsChart, DayChart } from './HealthCharts';
import {
  AboutCard,
  DemoBadge,
  HealthBackground,
  HealthSheet,
  HealthText,
  Highlight,
  MedicalNote,
  StatsRow,
  statusColor,
} from './HealthUi';
import { MetricChips } from './MetricChips';
import { PeriodSegment, type HealthPeriod } from './PeriodSegment';

/** Measures that have a detail screen (activity has its own screen). */
export type DetailMetric = 'heart' | 'oxygen' | 'temperature' | 'sleep';

export interface MetricDetailViewProps {
  metric: DetailMetric;
  onBack: () => void;
  /** Another chip: replaces this screen with the other measure. */
  onOpenMetric: (metric: DetailMetric) => void;
  onOpenAlerts: () => void;
}

/**
 * One detail screen for every measure (mockups "Cœur", "Oxygène", "Température", "Sommeil"):
 * coloured top with the chips, the big value, its status and the chart of the day, then a white
 * sheet with "À retenir", the stats, "À propos" and the health alerts button.
 */
export function MetricDetailView({ metric, onBack, onOpenMetric, onOpenAlerts }: MetricDetailViewProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const tokens = usePlatformTokens();
  const { watch, isPending, isError, refetch } = useSelectedWatch();
  const consent = useHealthConsent(watch?.id);
  const granted = consent.data?.granted === true;
  const snapshot = useHealthSnapshot(granted ? watch?.id : undefined);
  const data = snapshot.data ?? null;
  const current = data?.metrics[metric];

  let content;
  if (isPending || (watch && consent.isPending) || (granted && snapshot.isPending)) content = <LoadingState />;
  else if (isError || consent.isError || snapshot.isError) {
    content = (
      <ErrorState
        onRetry={() => {
          void refetch();
          void snapshot.refetch();
        }}
      />
    );
  } else if (!watch || !data || !current) {
    content = <EmptyState title={t('health.noData.title')} icon="pulse-outline" />;
  } else if (current.status === 'unmeasured') {
    content = (
      <EmptyState
        title={t('health.unmeasuredDetail.title', { metric: t(`health.metrics.${metric}`) })}
        message={t('health.unmeasuredDetail.message', { name: watch.childName })}
        icon="watch-outline"
      />
    );
  } else {
    content = null;
  }

  const ready = watch && data && current && current.status !== 'unmeasured';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} bounces={false}>
      <HealthBackground metric={metric} style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <View style={styles.backRow}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel={t('common.back')}
            style={styles.back}
            hitSlop={6}
          >
            <Ionicons name={tokens.header.backIcon} size={22} color={healthColors.brand} accessible={false} />
            {tokens.header.showBackLabel ? (
              <HealthText size={16} weight="semiBold" color={healthColors.brand}>
                {t('health.title')}
              </HealthText>
            ) : null}
          </Pressable>
          <DemoBadge />
        </View>
        {ready ? (
          <DetailTop snapshot={data} metric={current} onOpenMetric={onOpenMetric} />
        ) : (
          <HealthText size={tokens.isAndroid ? 24 : 28} weight="extraBold" tracking={-0.4} accessibilityRole="header">
            {t(`health.metrics.${metric}`)}
          </HealthText>
        )}
      </HealthBackground>
      <HealthSheet style={styles.sheet}>
        {content}
        {ready ? <DetailSheet watch={watch} metric={current} onOpenAlerts={onOpenAlerts} /> : null}
        <View style={styles.footer}>
          <MedicalNote />
        </View>
      </HealthSheet>
    </ScrollView>
  );
}

function DetailTop({
  snapshot,
  metric,
  onOpenMetric,
}: {
  snapshot: HealthSnapshot;
  metric: Metric;
  onOpenMetric: (metric: DetailMetric) => void;
}) {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const format = useHealthFormat();
  const { width } = useWindowDimensions();
  const [period, setPeriod] = useState<HealthPeriod>('day');
  const key = metric.key as DetailMetric;
  const chips = RANGE_METRICS.map((item) => snapshot.metrics[item]).filter((item) => item.status !== 'unmeasured');
  const parts = metric.value !== null ? format.valueParts(metric.value, metric.unit) : { value: '', unit: '' };
  const status = format.statusLabel(metric);
  const tone = statusColor(metric.status);
  const range = format.range(metric);
  const chartWidth = width - 40;

  let chart = null;
  if (period !== 'day') {
    chart = (
      <View style={styles.soon}>
        <HealthText size={13} color={healthColors.muted} align="center">
          {t('health.period.soon')}
        </HealthText>
      </View>
    );
  } else if (key === 'sleep') {
    chart = (
      <BarsChart
        metric={key}
        width={chartWidth}
        axisStart={SLEEP_AXIS_START_MIN}
        usualRange={metric.usualRange}
        bars={(metric.series ?? []).map((point) => ({
          value: point.value,
          label: 'weekday' in point.label ? weekdayShort(point.label.weekday, format.language).charAt(0).toLocaleUpperCase() : '',
        }))}
        accessibilityLabel={t('health.a11y.barsChart')}
      />
    );
  } else {
    chart = (
      <DayChart
        metric={key}
        width={chartWidth}
        usualRange={metric.usualRange}
        points={(metric.series ?? []).flatMap((point) =>
          'time' in point.label ? [{ time: point.label.time, value: point.value }] : [],
        )}
        formatTime={format.timeOfDay}
        accessibilityLabel={t('health.a11y.dayChart', { metric: t(`health.metrics.${key}`), status })}
      />
    );
  }

  const legendRight =
    key === 'sleep' && metric.window
      ? t('health.sleepWindow', { from: format.timeOfDay(metric.window.from), to: format.timeOfDay(metric.window.to) })
      : metric.measuredAt && metric.reliability
        ? t('health.measuredLegend', {
            time: format.clock(metric.measuredAt),
            reliability: t(`health.reliability.${metric.reliability}`),
          })
        : '';

  return (
    <>
      <MetricChips metrics={chips} active={key} onSelect={(item) => item !== key && onOpenMetric(item as DetailMetric)} />
      <View style={styles.titleRow}>
        <HealthText size={tokens.isAndroid ? 24 : 28} weight="extraBold" tracking={-0.4} accessibilityRole="header">
          {t(`health.metrics.${key}`)}
        </HealthText>
        {metric.subtitle ? (
          <HealthText size={13} color={healthColors.muted} style={styles.shrink}>
            {t(`health.subtitle.${metric.subtitle}`)}
          </HealthText>
        ) : null}
      </View>
      <View style={styles.valueRow}>
        <View style={styles.value} accessible accessibilityLabel={format.metricValue(metric)}>
          <HealthText size={64} weight="extraBold" tracking={-2.5} lineHeight={64} maxFontSizeMultiplier={1.2}>
            {parts.value}
          </HealthText>
          {parts.unit ? (
            <HealthText size={17} weight="bold" color={healthColors.muted}>
              {parts.unit}
            </HealthText>
          ) : null}
        </View>
        <View style={styles.statusBox}>
          <View style={[styles.pill, { backgroundColor: withAlpha(tone, 0.15) }]}>
            <View style={[styles.pillDot, { backgroundColor: tone }]} />
            <HealthText size={13} weight="extraBold" color={tone}>
              {status}
            </HealthText>
          </View>
          {range ? (
            <HealthText size={12} color={healthColors.muted}>
              {range}
            </HealthText>
          ) : null}
        </View>
      </View>
      <PeriodSegment value={period} onChange={setPeriod} accessibilityLabel={t(`health.metrics.${key}`)} />
      {chart}
      <View style={styles.legend}>
        <View style={styles.legendSwatch} />
        <HealthText size={12} color={healthColors.muted}>
          {t('health.rangeLegend')}
        </HealthText>
        <View style={styles.flex} />
        <HealthText size={12} color={healthColors.muted}>
          {legendRight}
        </HealthText>
      </View>
    </>
  );
}

function DetailSheet({ watch, metric, onOpenAlerts }: { watch: Watch; metric: Metric; onOpenAlerts: () => void }) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const tokens = usePlatformTokens();
  const updateSettings = useUpdateWatchSettings();
  const key: MetricKey = metric.key;
  const night = watch.settings.nightMode;

  return (
    <View style={styles.sheetBody}>
      {metric.highlight ? <Highlight metric={key} text={format.text(metric.highlight, watch.childName)} /> : null}
      {metric.stats?.length ? (
        <StatsRow
          items={metric.stats.map((item) => ({
            value: format.stat(item.value),
            label: format.text(item.label, watch.childName),
          }))}
        />
      ) : null}
      {key === 'sleep' ? (
        <View style={styles.nightMode}>
          <View style={styles.flex}>
            <HealthText size={15} weight="bold">
              {t('health.nightMode.title')}
            </HealthText>
            <HealthText size={12.5} color={healthColors.muted} lineHeight={18}>
              {t('health.nightMode.text', { from: format.timeOfDay(night.from), to: format.timeOfDay(night.to) })}
            </HealthText>
          </View>
          <Toggle
            value={night.enabled}
            disabled={updateSettings.isPending}
            accessibilityLabel={t('health.a11y.nightMode')}
            onValueChange={(enabled) => updateSettings.mutate({ watchId: watch.id, patch: { nightMode: { ...night, enabled } } })}
          />
        </View>
      ) : null}
      {metric.about ? <AboutCard text={format.text(metric.about, watch.childName)} /> : null}
      {key !== 'sleep' ? (
        <Pressable
          onPress={onOpenAlerts}
          accessibilityRole="button"
          style={({ pressed }) => [styles.outline, { borderRadius: tokens.buttonRadius }, pressed ? styles.pressed : null]}
        >
          <Ionicons name="notifications-outline" size={18} color={healthColors.muted} accessible={false} />
          <HealthText size={14.5} weight="bold">
            {t('health.setAlerts')}
          </HealthText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: healthColors.surface },
  content: { flexGrow: 1 },
  flex: { flex: 1 },
  shrink: { flexShrink: 1 },
  pressed: { opacity: 0.7 },
  top: { paddingHorizontal: 20, paddingBottom: 44, gap: 12 },
  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: 44, minHeight: 44 },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  valueRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  value: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexShrink: 1 },
  statusBox: { alignItems: 'flex-end', gap: 6, paddingBottom: 6 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingLeft: 9,
    paddingRight: 11,
    borderRadius: 14,
  },
  pillDot: { width: 7, height: 7, borderRadius: 4 },
  soon: { height: 104, justifyContent: 'center' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  legendSwatch: {
    width: 16,
    height: 8,
    borderRadius: 2,
    backgroundColor: withAlpha(healthColors.shadow, 0.06),
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: withAlpha(healthColors.shadow, 0.3),
  },
  sheet: { paddingTop: 18, paddingHorizontal: 20, paddingBottom: 20 },
  sheetBody: { gap: 12 },
  footer: { marginTop: 'auto', paddingTop: 12 },
  nightMode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: healthColors.line,
  },
  outline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 44,
    borderWidth: 1.5,
    borderColor: healthColors.outline,
  },
});
