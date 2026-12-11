import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { healthColors, metricColors } from '@/shared/theme';

import { useHealthFormat } from '../format';
import { goalPercent, railScale, ratioBetween } from '../rules';
import type { Metric } from '../types';
import { ProgressRail, RangeRail } from './HealthGraphics';
import { HealthText, MetricIcon, StatusFace, statusColor } from './HealthUi';

/** Status text of a home row: "Habituel", "Habituelle · au poignet", "78 % de l'objectif". */
export function useRowStatus() {
  const { t } = useTranslation();
  const format = useHealthFormat();
  return (metric: Metric) => {
    const label = format.statusLabel(metric, goalPercent(metric.value, metric.goal));
    return metric.key === 'temperature' && metric.subtitle === 'wrist' && metric.status === 'usual'
      ? t('health.statusAtWrist', { status: label })
      : label;
  };
}

/** Home row of a measure: icon tile, name + status face, value (18 px, 800) and its rail. */
export function MetricRow({ metric, divider, onPress }: { metric: Metric; divider: boolean; onPress: () => void }) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  const rowStatus = useRowStatus();
  const colors = metricColors[metric.key];
  const name = t(`health.metrics.${metric.key}`);
  const value = format.metricValue(metric);
  const status = rowStatus(metric);
  const scale = railScale(metric);

  let rail = null;
  if (metric.value !== null && metric.goal) {
    rail = <ProgressRail metric={metric.key} progress={metric.value / metric.goal} accessibilityLabel={status} />;
  } else if (metric.value !== null && scale && metric.usualRange) {
    rail = (
      <RangeRail
        metric={metric.key}
        range={[ratioBetween(metric.usualRange[0], scale), ratioBetween(metric.usualRange[1], scale)]}
        value={ratioBetween(metric.value, scale)}
        accessibilityLabel={`${value}. ${format.range(metric) ?? ''}`}
      />
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('health.a11y.row', { metric: name, value, status })}
      style={({ pressed }) => [styles.row, divider ? styles.divider : null, pressed ? styles.pressed : null]}
    >
      <View style={[styles.tile, { backgroundColor: colors.soft }]}>
        <MetricIcon metric={metric.key} color={colors.ink} />
      </View>
      <View style={styles.texts}>
        <HealthText size={16} weight="bold">
          {name}
        </HealthText>
        <View style={styles.status}>
          {metric.status !== 'unmeasured' ? <StatusFace status={metric.status} accessibilityLabel={status} /> : null}
          <HealthText size={13.5} weight="bold" color={statusColor(metric.status)} style={styles.shrink}>
            {status}
          </HealthText>
        </View>
      </View>
      <View style={styles.end}>
        <HealthText size={19} weight="extraBold" tracking={-0.2} numberOfLines={1}>
          {value}
        </HealthText>
        {rail}
      </View>
    </Pressable>
  );
}

/** Measure the watch cannot take: grey icon in a dashed tile, "Non mesuré", never a value. */
export function UnmeasuredRow({ metric, divider }: { metric: Metric; divider: boolean }) {
  const { t } = useTranslation();
  const name = t(`health.metrics.${metric.key}`);
  const status = t('health.statusLabel.unmeasured');
  return (
    <View style={[styles.row, divider ? styles.divider : null]} accessible accessibilityLabel={`${name} : ${status}`}>
      <View style={[styles.tile, styles.dashed]}>
        <MetricIcon metric={metric.key} size={19} color={healthColors.faint} />
      </View>
      <HealthText size={16} weight="bold" color={healthColors.unmeasuredName} style={styles.texts}>
        {name}
      </HealthText>
      <HealthText size={13.5} weight="semiBold" color={healthColors.muted}>
        {status}
      </HealthText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 10 },
  divider: { borderBottomWidth: 1, borderBottomColor: healthColors.line },
  pressed: { opacity: 0.7 },
  tile: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  dashed: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: healthColors.unmeasuredBorder },
  texts: { flex: 1, minWidth: 0, gap: 4 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  shrink: { flexShrink: 1 },
  end: { alignItems: 'flex-end', gap: 7 },
});
