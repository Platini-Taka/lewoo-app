import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { healthColors, metricColors, type MetricKey } from '@/shared/theme';

import { useHealthFormat } from '../format';
import type { Metric } from '../types';
import { HealthText, MetricIcon } from './HealthUi';

/**
 * Equal-width pills "88 bpm · 98 % · 36,7 °C · 9 h 10" to move between detail screens.
 * The active one is filled with its measure colour, the others are white.
 */
export function MetricChips({
  metrics,
  active,
  onSelect,
}: {
  metrics: readonly Metric[];
  active: MetricKey;
  onSelect: (metric: MetricKey) => void;
}) {
  const { t } = useTranslation();
  const format = useHealthFormat();
  return (
    <View style={styles.row} accessibilityLabel={t('health.otherMetrics')}>
      {metrics.map((metric) => {
        const selected = metric.key === active;
        const colors = metricColors[metric.key];
        const value = format.metricValue(metric);
        return (
          <Pressable
            key={metric.key}
            onPress={() => onSelect(metric.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={`${t(`health.metrics.${metric.key}`)} ${value}`}
            hitSlop={{ top: 4, bottom: 4 }}
            style={[styles.chip, selected ? { backgroundColor: colors.ink } : styles.idle]}
          >
            <MetricIcon metric={metric.key} size={15} color={selected ? healthColors.surface : colors.strong} />
            <HealthText
              size={12}
              weight="extraBold"
              color={selected ? healthColors.surface : healthColors.ink}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
            >
              {value}
            </HealthText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6 },
  chip: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 40,
    paddingHorizontal: 4,
    borderRadius: 12,
  },
  idle: {
    backgroundColor: healthColors.surface,
    shadowColor: healthColors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
});
