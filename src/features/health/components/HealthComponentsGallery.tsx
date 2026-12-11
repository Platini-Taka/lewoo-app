import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { useGeofences } from '@/features/geofences';
import { useLastPosition } from '@/features/location';
import { ChildSwitcher, useWatches, type Watch } from '@/features/watches';
import { useListText } from '@/shared/i18n';
import { weekdayShort } from '@/shared/lib/dates';
import { healthColors, type MetricKey } from '@/shared/theme';
import { ErrorState, LoadingState } from '@/shared/ui';

import { useHealthFormat } from '../format';
import { useHealthSnapshot } from '../hooks';
import { goalPercent, healthSummary, homeRows, RANGE_METRICS, railScale, ratioBetween, SLEEP_AXIS_START_MIN } from '../rules';
import type { HealthSnapshot, Metric } from '../types';
import { BarsChart, DayChart } from './HealthCharts';
import { BigHeart, BigRing, ProgressRail, RangeGauge, RangeRail } from './HealthGraphics';
import { HealthTitleBar, SafetyLine } from './HealthHeader';
import {
  AboutCard,
  DemoBadge,
  HealthBackground,
  HealthSheet,
  HealthText,
  Highlight,
  MedicalNote,
  StatsRow,
  StatusFace,
} from './HealthUi';
import { MetricChips } from './MetricChips';
import { MetricRow, UnmeasuredRow } from './MetricRow';
import { PeriodSegment, type HealthPeriod } from './PeriodSegment';

/**
 * Development only ("Composants santé" in the developer menu): every health component, fed with
 * the simulated data of Nathan and Grâce, to check them on a phone before the real screens.
 */
export function HealthComponentsGallery() {
  const { t } = useTranslation();
  const watches = useWatches();
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);

  if (watches.isPending) return <LoadingState />;
  if (watches.isError) return <ErrorState onRetry={() => void watches.refetch()} />;

  const list = watches.data;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Section title={t('healthGallery.common')}>
        <View style={styles.row}>
          <DemoBadge />
          <StatusFace status="usual" accessibilityLabel={t('health.statusLabel.oxygen.usual')} />
          <StatusFace status="watch" accessibilityLabel={t('health.statusLabel.sleep.below')} />
        </View>
        <ChildSwitcher variant="health" watches={list} selectedId={selectedId ?? list[0]?.id} onSelect={setSelectedId} />
      </Section>
      {list.map((watch) => (
        <ChildGallery key={watch.id} watch={watch} watches={list} />
      ))}
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <HealthText size={13} weight="bold" color={healthColors.muted} accessibilityRole="header">
        {title}
      </HealthText>
      {children}
    </View>
  );
}

function ChildGallery({ watch, watches }: { watch: Watch; watches: readonly Watch[] }) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const listText = useListText();
  const snapshot = useHealthSnapshot(watch.id);
  const position = useLastPosition(watch.id);
  const zones = useGeofences(watch.id);
  const [detail, setDetail] = useState<MetricKey>('heart');

  if (snapshot.isPending) return <LoadingState />;
  if (snapshot.isError || !snapshot.data) return <ErrorState onRetry={() => void snapshot.refetch()} />;
  const data = snapshot.data;
  const summary = healthSummary(data);
  const rows = homeRows(data);
  const allRows = rows.measured.length + rows.unmeasured.length;
  const hero = data.metrics[data.hero.kind];
  const chips = RANGE_METRICS.map((key) => data.metrics[key]).filter((metric) => metric.status !== 'unmeasured');
  const shown = chips.find((metric) => metric.key === detail) ?? chips[0];
  const title =
    summary.toWatch > 0
      ? t('health.summary.toWatch', { count: summary.toWatch })
      : t('health.summary.inRange', { count: summary.usual, total: summary.measured });
  const hint =
    rows.unmeasured.length > 0
      ? t('health.summary.watchMetrics', {
          metrics: listText(watch.capabilities.healthMetrics.map((key) => t(`health.metrics.${key}`).toLocaleLowerCase())),
        })
      : t('health.summary.inRangeHint');

  return (
    <View style={styles.child}>
      <HealthText size={22} weight="extraBold" accessibilityRole="header">
        {watch.childName}
      </HealthText>

      <Section title={t('healthGallery.home')}>
        <View style={styles.frame}>
          <HealthBackground metric={data.hero.kind} style={styles.top}>
            <HealthTitleBar unreadCount={1} onOpenNotifications={noop} onOpenSettings={noop} />
            <ChildSwitcher variant="health" watches={watches} selectedId={watch.id} onSelect={noop} />
            <SafetyLine watch={watch} position={position.data ?? undefined} zones={zones.data ?? []} onPress={noop} />
            <View style={styles.center}>
              <HeroGraphic snapshot={data} metric={hero} />
              <HealthText size={21} weight="extraBold" align="center">
                {format.text(data.hero.title, watch.childName)}
              </HealthText>
              <HealthText size={13.5} color={healthColors.muted} align="center" lineHeight={20}>
                {format.text(data.hero.text, watch.childName)}
              </HealthText>
            </View>
          </HealthBackground>
          <HealthSheet style={styles.sheet}>
            <View style={styles.row}>
              <RangeGauge
                segments={summary.segments}
                label={summary.toWatch > 0 ? String(summary.toWatch) : `${summary.usual}/${summary.measured}`}
                accessibilityLabel={`${title}. ${hint}`}
              />
              <View style={styles.flex}>
                <HealthText size={16} weight="extraBold">
                  {title}
                </HealthText>
                <HealthText size={12.5} color={healthColors.muted}>
                  {hint}
                </HealthText>
              </View>
            </View>
            {rows.measured.map((metric, index) => (
              <MetricRow key={metric.key} metric={metric} divider={index < allRows - 1} onPress={noop} />
            ))}
            {rows.unmeasured.map((metric, index) => (
              <UnmeasuredRow key={metric.key} metric={metric} divider={rows.measured.length + index < allRows - 1} />
            ))}
            <MedicalNote />
          </HealthSheet>
        </View>
      </Section>

      <Section title={t('healthGallery.rails')}>
        {Object.values(data.metrics).map((metric) => (
          <Rails key={metric.key} metric={metric} />
        ))}
      </Section>

      {shown ? (
        <Section title={t('healthGallery.detail')}>
          <MetricChips metrics={chips} active={shown.key} onSelect={setDetail} />
          <Detail watch={watch} metric={shown} />
        </Section>
      ) : null}
    </View>
  );
}

function HeroGraphic({ snapshot, metric }: { snapshot: HealthSnapshot; metric: Metric }) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  if (metric.value === null) return null;
  const parts = format.valueParts(metric.value, metric.unit);
  if (snapshot.hero.kind === 'heart') {
    return (
      <BigHeart
        value={parts.value}
        unitLabel={t('health.bpm')}
        accessibilityLabel={t('health.a11y.heart', { value: parts.value })}
      />
    );
  }
  const percent = goalPercent(metric.value, metric.goal) ?? 0;
  return (
    <BigRing
      metric="activity"
      progress={percent / 100}
      value={parts.value}
      unitLabel={parts.unit}
      accessibilityLabel={t('health.a11y.ring', { value: format.value(metric.value, metric.unit), percent: `${percent} %` })}
    />
  );
}

/** Each measure's rail alone, with its value: checks where the dot sits. */
function Rails({ metric }: { metric: Metric }) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const name = t(`health.metrics.${metric.key}`);
  if (metric.value === null) {
    return (
      <HealthText size={13} color={healthColors.muted}>
        {`${name} · ${t('health.statusLabel.unmeasured')}`}
      </HealthText>
    );
  }
  const value = format.metricValue(metric);
  return (
    <View style={styles.row}>
      <HealthText size={13} weight="bold" style={styles.flex}>
        {`${name} · ${value}`}
      </HealthText>
      {metric.goal ? (
        <ProgressRail metric={metric.key} progress={metric.value / metric.goal} accessibilityLabel={value} />
      ) : metric.usualRange ? (
        <RailFor metric={metric} label={`${value}. ${format.range(metric) ?? ''}`} />
      ) : null}
    </View>
  );
}

function RailFor({ metric, label }: { metric: Metric; label: string }) {
  const scale = railScale(metric);
  if (!scale || !metric.usualRange || metric.value === null) return null;
  return (
    <RangeRail
      metric={metric.key}
      range={[ratioBetween(metric.usualRange[0], scale), ratioBetween(metric.usualRange[1], scale)]}
      value={ratioBetween(metric.value, scale)}
      accessibilityLabel={label}
    />
  );
}

function Detail({ watch, metric }: { watch: Watch; metric: Metric }) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const { width } = useWindowDimensions();
  const [period, setPeriod] = useState<HealthPeriod>('day');
  const name = t(`health.metrics.${metric.key}`);
  const chartWidth = width - 40;

  return (
    <View style={styles.detail}>
      <PeriodSegment value={period} onChange={setPeriod} accessibilityLabel={name} />
      {metric.key === 'sleep' ? (
        <BarsChart
          metric="sleep"
          width={chartWidth}
          axisStart={SLEEP_AXIS_START_MIN}
          usualRange={metric.usualRange}
          bars={(metric.series ?? []).map((point) => ({
            value: point.value,
            label:
              'weekday' in point.label ? weekdayShort(point.label.weekday, format.language).charAt(0).toLocaleUpperCase() : '',
          }))}
          accessibilityLabel={t('health.a11y.barsChart')}
        />
      ) : (
        <DayChart
          key={metric.key}
          metric={metric.key}
          width={chartWidth}
          usualRange={metric.usualRange}
          points={(metric.series ?? []).flatMap((point) =>
            'time' in point.label ? [{ time: point.label.time, value: point.value }] : [],
          )}
          formatTime={format.timeOfDay}
          accessibilityLabel={t('health.a11y.dayChart', { metric: name, status: format.statusLabel(metric) })}
        />
      )}
      {metric.highlight ? <Highlight metric={metric.key} text={format.text(metric.highlight, watch.childName)} /> : null}
      {metric.stats?.length ? (
        <StatsRow
          items={metric.stats.map((item) => ({
            value: format.stat(item.value),
            label: format.text(item.label, watch.childName),
          }))}
        />
      ) : null}
      {metric.about ? <AboutCard text={format.text(metric.about, watch.childName)} /> : null}
    </View>
  );
}

function noop() {}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: healthColors.page },
  content: { padding: 20, gap: 24, paddingBottom: 48 },
  section: { gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  child: { gap: 18 },
  frame: { borderRadius: 20, overflow: 'hidden', marginHorizontal: -8 },
  top: { padding: 16, paddingBottom: 36, gap: 11 },
  center: { alignItems: 'center', gap: 4 },
  sheet: { padding: 16, gap: 4 },
  detail: { gap: 12 },
});
