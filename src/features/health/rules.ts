import type { HealthMetric } from '@/shared/lib/schemas';

import type { HealthReadings, HealthSnapshot, HeroKind, Metric, MetricReading, MetricStatus } from './types';

/** Every measure, in display order. */
export const HEALTH_METRICS: readonly HealthMetric[] = ['heart', 'oxygen', 'temperature', 'sleep', 'activity'];

export interface MetricStatusResult {
  status: MetricStatus;
  direction: 'below' | 'above' | null;
}

/**
 * Status of a measure, ONLY against the child's own usual range (last 30 days):
 * - not measured by the watch, or no value: unmeasured (never a made-up value);
 * - no usual range known yet: usual (nothing to compare with);
 * - inside the range, bounds included: usual; outside: watch.
 * There is no medical threshold here, on purpose.
 */
export function metricStatus(
  value: number | null,
  usualRange: readonly [number, number] | undefined,
  measured: boolean,
): MetricStatusResult {
  if (!measured || value === null) return { status: 'unmeasured', direction: null };
  if (!usualRange) return { status: 'usual', direction: null };
  const [min, max] = usualRange;
  if (value < min) return { status: 'watch', direction: 'below' };
  if (value > max) return { status: 'watch', direction: 'above' };
  return { status: 'usual', direction: null };
}

/** Home hero: the heart when the watch measures it, otherwise the activity ring. */
export function heroKind(healthMetrics: readonly HealthMetric[]): HeroKind {
  return healthMetrics.includes('heart') ? 'heart' : 'activity';
}

/** Share of the daily goal reached, in whole percent. null without a goal or a value. */
export function goalPercent(value: number | null, goal: number | undefined): number | null {
  if (value === null || goal === undefined) return null;
  return Math.round((value / goal) * 100);
}

/** A reading becomes a measure with its status. A measure the watch cannot take keeps no value. */
export function toMetric(key: HealthMetric, reading: MetricReading | undefined, measured: boolean): Metric {
  if (!measured || !reading) {
    return { key, value: null, unit: reading?.unit ?? DEFAULT_UNITS[key], status: 'unmeasured', direction: null };
  }
  return { ...reading, key, ...metricStatus(reading.value, reading.usualRange, true) };
}

const DEFAULT_UNITS: Record<HealthMetric, Metric['unit']> = {
  heart: 'bpm',
  oxygen: 'percent',
  temperature: 'celsius',
  sleep: 'minutes',
  activity: 'steps',
};

/** What a screen shows for a child: every measure, with its status, and the hero chosen from the watch. */
export function buildSnapshot(record: HealthReadings, healthMetrics: readonly HealthMetric[]): HealthSnapshot {
  const metric = (key: HealthMetric) => toMetric(key, record.readings[key], healthMetrics.includes(key));
  return {
    watchId: record.watchId,
    isDemo: record.isDemo,
    hero: { kind: heroKind(healthMetrics), title: record.hero.title, text: record.hero.text },
    metrics: {
      heart: metric('heart'),
      oxygen: metric('oxygen'),
      temperature: metric('temperature'),
      sleep: metric('sleep'),
      activity: metric('activity'),
    },
  };
}

/** Measures compared with the child's usual range (home gauge). Activity has a goal instead. */
export const RANGE_METRICS: readonly HealthMetric[] = ['heart', 'oxygen', 'temperature', 'sleep'];

/** Order of the rows on the health home (mockup). */
export const HOME_ROW_ORDER: readonly HealthMetric[] = ['heart', 'oxygen', 'temperature', 'activity', 'sleep'];

export interface HealthSummary {
  /** Gauge segments: measured first, then the ones the watch cannot take. */
  segments: { key: HealthMetric; status: MetricStatus }[];
  measured: number;
  usual: number;
  toWatch: number;
}

/** "4 sur 4 dans ses habitudes" / "1 mesure à surveiller". */
export function healthSummary(snapshot: HealthSnapshot): HealthSummary {
  const ranged = RANGE_METRICS.map((key) => snapshot.metrics[key]);
  const measured = ranged.filter((metric) => metric.status !== 'unmeasured');
  const unmeasured = ranged.filter((metric) => metric.status === 'unmeasured');
  return {
    segments: [...measured, ...unmeasured].map((metric) => ({ key: metric.key, status: metric.status })),
    measured: measured.length,
    usual: measured.filter((metric) => metric.status === 'usual').length,
    toWatch: measured.filter((metric) => metric.status === 'watch').length,
  };
}

/** Home rows: the measures the watch takes (without the hero), then the ones it cannot take. */
export function homeRows(snapshot: HealthSnapshot): { measured: Metric[]; unmeasured: Metric[] } {
  const metrics = HOME_ROW_ORDER.map((key) => snapshot.metrics[key]);
  return {
    measured: metrics.filter((metric) => metric.status !== 'unmeasured' && metric.key !== snapshot.hero.kind),
    unmeasured: metrics.filter((metric) => metric.status === 'unmeasured'),
  };
}

/** Bounds of a measure's rail: its scale, or its usual range widened on both sides. */
export function railScale(metric: Pick<Metric, 'scale' | 'usualRange'>): [number, number] | null {
  if (metric.scale) return metric.scale;
  if (!metric.usualRange) return null;
  const [min, max] = metric.usualRange;
  const margin = Math.max(max - min, 1);
  return [min - margin, max + margin];
}

/** Where a value sits between two bounds, from 0 to 1 (clamped). */
export function ratioBetween(value: number, [min, max]: readonly [number, number]): number {
  if (max <= min) return 0.5;
  return Math.min(1, Math.max(0, (value - min) / (max - min)));
}

/** Sleep bars start at 6 h 30 (in minutes), so that the differences between nights stay visible. */
export const SLEEP_AXIS_START_MIN = 390;
