import Ionicons from '@expo/vector-icons/Ionicons';
import { useTranslation } from 'react-i18next';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGeofences } from '@/features/geofences';
import { useLastPosition } from '@/features/location';
import { ChildSwitcher, useSelectWatch, useSelectedWatch, type Watch } from '@/features/watches';
import { useListText } from '@/shared/i18n';
import { healthColors, metricColors, type MetricKey } from '@/shared/theme';
import { Button, EmptyState, ErrorState, LoadingState } from '@/shared/ui';

import { useHealthFormat } from '../format';
import { useHealthAlertSettings, useHealthConsent, useHealthSnapshot } from '../hooks';
import { goalPercent, healthSummary, homeRows } from '../rules';
import { HEALTH_ALERT_KINDS } from '../schemas';
import type { HealthSnapshot } from '../types';
import { BigHeart, BigRing, RangeGauge } from './HealthGraphics';
import { HealthTitleBar, SafetyLine } from './HealthHeader';
import { HealthBackground, HealthSheet, HealthText, MedicalNote } from './HealthUi';
import { MetricRow, UnmeasuredRow } from './MetricRow';

export interface HealthHomeViewProps {
  unreadAlerts: number;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onAddWatch: () => void;
  /** No consent yet: opens the health consent screen. */
  onEnableTracking: () => void;
  onOpenAlerts: () => void;
  /** Safety line: the map when online, the "offline" screen otherwise. */
  onOpenPosition: () => void;
  onOpenOffline: () => void;
  /** Detail screen of a measure (heart, oxygen, temperature, sleep). */
  onOpenMetric: (metric: MetricKey) => void;
  onOpenActivity: () => void;
  /** "Voir les montres compatibles". */
  onOpenWatches: () => void;
}

/**
 * Health home (after sign-in), mockup "Santé": coloured top with the child, the safety line and the
 * hero (heart if the watch measures it, otherwise the activity ring), then a white sheet with the
 * gauge and one row per measure. Without the parent's consent it only invites to turn tracking on.
 */
export function HealthHomeView(props: HealthHomeViewProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const selected = useSelectedWatch();
  const selectWatch = useSelectWatch();
  const watch = selected.watch;
  const consent = useHealthConsent(watch?.id);
  const granted = consent.data?.granted === true;
  const snapshot = useHealthSnapshot(granted ? watch?.id : undefined);
  const data = snapshot.data ?? null;
  const position = useLastPosition(watch?.id);
  const zones = useGeofences(watch?.id);

  const refresh = () => {
    void selected.refetch();
    void consent.refetch();
    if (granted) void snapshot.refetch();
  };

  let top = null;
  let sheet;
  if (selected.isPending || (watch && consent.isPending) || (granted && snapshot.isPending)) {
    sheet = <LoadingState />;
  } else if (selected.isError || consent.isError || snapshot.isError) {
    sheet = <ErrorState onRetry={refresh} />;
  } else if (!watch) {
    sheet = (
      <EmptyState
        title={t('map.noWatchTitle')}
        message={t('map.noWatchMessage')}
        icon="watch-outline"
        action={{ label: t('myWatches.add'), onPress: props.onAddWatch }}
      />
    );
  } else if (!granted) {
    sheet = <ConsentInvite watch={watch} onEnable={props.onEnableTracking} />;
  } else if (!data) {
    sheet = (
      <EmptyState
        title={t('health.noData.title')}
        message={t('health.noData.message', { name: watch.childName })}
        icon="pulse-outline"
      />
    );
  } else {
    top = <Hero watch={watch} snapshot={data} onOpenMetric={props.onOpenMetric} onOpenActivity={props.onOpenActivity} />;
    sheet = <TodaySheet watch={watch} snapshot={data} {...props} />;
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      bounces={false}
      refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
    >
      <HealthBackground metric={data?.hero.kind ?? 'heart'} style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <HealthTitleBar
          unreadCount={props.unreadAlerts}
          onOpenNotifications={props.onOpenNotifications}
          onOpenSettings={props.onOpenSettings}
        />
        {selected.watches.length > 1 ? (
          <ChildSwitcher variant="health" watches={selected.watches} selectedId={watch?.id} onSelect={selectWatch} />
        ) : null}
        {watch ? (
          <SafetyLine
            watch={watch}
            position={position.data ?? undefined}
            zones={zones.data ?? []}
            onPress={watch.online ? props.onOpenPosition : props.onOpenOffline}
          />
        ) : null}
        {top}
      </HealthBackground>
      <HealthSheet style={styles.sheet}>
        {sheet}
        <View style={styles.footer}>
          {watch && granted ? <AlertsLink watchId={watch.id} onPress={props.onOpenAlerts} /> : null}
          <MedicalNote />
        </View>
      </HealthSheet>
    </ScrollView>
  );
}

/** Centre of the top: big heart (or activity ring), title, text and "Voir la journée ›". */
function Hero({
  watch,
  snapshot,
  onOpenMetric,
  onOpenActivity,
}: {
  watch: Watch;
  snapshot: HealthSnapshot;
  onOpenMetric: (metric: MetricKey) => void;
  onOpenActivity: () => void;
}) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const kind = snapshot.hero.kind;
  const metric = snapshot.metrics[kind];
  const title = format.text(snapshot.hero.title, watch.childName);
  const text = format.text(snapshot.hero.text, watch.childName);
  const link = kind === 'heart' ? t('health.seeDay') : t('health.seeActivity');
  const open = kind === 'heart' ? () => onOpenMetric('heart') : onOpenActivity;

  let graphic = null;
  if (metric.value !== null) {
    const parts = format.valueParts(metric.value, metric.unit);
    if (kind === 'heart') {
      graphic = (
        <BigHeart
          value={parts.value}
          unitLabel={t('health.bpm')}
          accessibilityLabel={t('health.a11y.heart', { value: parts.value })}
        />
      );
    } else {
      const percent = goalPercent(metric.value, metric.goal) ?? 0;
      graphic = (
        <BigRing
          metric="activity"
          progress={percent / 100}
          value={parts.value}
          unitLabel={parts.unit}
          accessibilityLabel={t('health.a11y.ring', { value: format.value(metric.value, metric.unit), percent: `${percent} %` })}
        />
      );
    }
  }

  return (
    <Pressable onPress={open} accessibilityRole="button" accessibilityHint={link} style={styles.hero}>
      {graphic}
      <HealthText size={21} weight="extraBold" tracking={-0.3} align="center" style={styles.heroTitle}>
        {title}
      </HealthText>
      <HealthText size={13.5} color={healthColors.muted} align="center" lineHeight={20} style={styles.heroText}>
        {text}
      </HealthText>
      <View style={styles.seeMore}>
        <HealthText size={13} weight="extraBold" color={metricColors[kind].ink}>
          {link}
        </HealthText>
        <Ionicons name="chevron-forward" size={15} color={metricColors[kind].ink} accessible={false} />
      </View>
    </Pressable>
  );
}

/** White sheet: gauge + summary, measured rows, then the measures the watch cannot take. */
function TodaySheet({ watch, snapshot, ...props }: HealthHomeViewProps & { watch: Watch; snapshot: HealthSnapshot }) {
  const { t } = useTranslation();
  const listText = useListText();
  const summary = healthSummary(snapshot);
  const rows = homeRows(snapshot);
  const allRows = rows.measured.length + rows.unmeasured.length;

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
  const gaugeLabel = summary.toWatch > 0 ? String(summary.toWatch) : `${summary.usual}/${summary.measured}`;

  const open = (key: MetricKey) => (key === 'activity' ? props.onOpenActivity() : props.onOpenMetric(key));

  return (
    <View>
      <View style={styles.summary}>
        <RangeGauge
          segments={summary.segments}
          label={gaugeLabel}
          accessibilityLabel={t('health.a11y.gauge', { summary: title, hint })}
        />
        <View style={styles.flex}>
          <HealthText size={17} weight="extraBold" accessibilityRole="header">
            {title}
          </HealthText>
          <HealthText size={13.5} color={healthColors.muted} style={styles.hint}>
            {hint}
          </HealthText>
        </View>
      </View>
      {rows.measured.map((metric, index) => (
        <MetricRow key={metric.key} metric={metric} divider={index < allRows - 1} onPress={() => open(metric.key)} />
      ))}
      {rows.unmeasured.map((metric, index) => (
        <UnmeasuredRow key={metric.key} metric={metric} divider={rows.measured.length + index < allRows - 1} />
      ))}
      {rows.unmeasured.length > 0 ? (
        <Pressable onPress={props.onOpenWatches} accessibilityRole="link" style={styles.compatible} hitSlop={8}>
          <HealthText size={13} weight="bold" color={healthColors.brand}>
            {t('health.summary.compatibleWatches')}
          </HealthText>
        </Pressable>
      ) : null}
    </View>
  );
}

/** "🔔 Alertes santé désactivées · Régler". */
function AlertsLink({ watchId, onPress }: { watchId: string; onPress: () => void }) {
  const { t } = useTranslation();
  const alerts = useHealthAlertSettings(watchId);
  const enabled = alerts.data ? HEALTH_ALERT_KINDS.filter((kind) => alerts.data.rules[kind].enabled).length : 0;
  const state = enabled === 0 ? t('health.alertsOffShort') : t('health.alertsOn', { count: enabled });
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${state}. ${t('health.adjust')}`}
      style={styles.alerts}
    >
      <Ionicons name="notifications-outline" size={15} color={healthColors.muted} accessible={false} />
      <HealthText size={13} weight="semiBold" color={healthColors.muted}>
        {state}
      </HealthText>
      <HealthText size={13} weight="extraBold" color={healthColors.brand}>
        {t('health.adjust')}
      </HealthText>
    </Pressable>
  );
}

function ConsentInvite({ watch, onEnable }: { watch: Watch; onEnable: () => void }) {
  const { t } = useTranslation();
  return (
    <View style={styles.invite}>
      <View style={[styles.inviteIcon, { backgroundColor: metricColors.heart.soft }]}>
        <Ionicons name="heart-outline" size={32} color={metricColors.heart.ink} accessible={false} />
      </View>
      <HealthText size={20} weight="extraBold" align="center" accessibilityRole="header">
        {t('health.invite.title', { name: watch.childName })}
      </HealthText>
      <HealthText size={15} color={healthColors.muted} align="center" lineHeight={21}>
        {t('health.invite.message')}
      </HealthText>
      <Button label={t('health.invite.action')} onPress={onEnable} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: healthColors.surface },
  content: { flexGrow: 1 },
  flex: { flex: 1 },
  top: { paddingHorizontal: 20, paddingBottom: 36, gap: 11 },
  hero: { alignItems: 'center', gap: 4 },
  heroTitle: { marginTop: 8 },
  heroText: { maxWidth: 310 },
  seeMore: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2, minHeight: 24 },
  sheet: { paddingTop: 16, paddingHorizontal: 20, paddingBottom: 8, gap: 4 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: 6, paddingBottom: 10 },
  hint: { marginTop: 2 },
  compatible: { paddingLeft: 56, paddingTop: 6, paddingBottom: 6, minHeight: 32, justifyContent: 'center' },
  footer: { marginTop: 'auto', paddingTop: 8 },
  alerts: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44 },
  invite: { alignItems: 'stretch', gap: 14, paddingVertical: 16 },
  inviteIcon: { alignSelf: 'center', width: 64, height: 64, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
