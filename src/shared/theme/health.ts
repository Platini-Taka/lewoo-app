import type { HealthMetric } from '@/shared/lib/schemas';

/**
 * Health screens (light theme only). The only place where health colours are written.
 * Text colours are checked for ≥ 4.5:1 on `surface` and `page`.
 */
export const healthColors = {
  /** Main text. */
  ink: '#14183A',
  /** Secondary text. */
  muted: '#5B6178',
  /** Lines and dotted strokes only: too light for text (3.3:1 on white). */
  faint: '#8A8FA6',
  /** Separators. */
  line: '#EEF0F6',
  surface: '#FFFFFF',
  page: '#F7F7FB',
  brand: '#4F46E5',
  /** Status "usual". */
  ok: '#08765A',
  /** Status "to watch". */
  watch: '#B45309',
  demoBg: '#FFF1E6',
  demoInk: '#92400E',
} as const;

/**
 * One colour per measure, used EVERYWHERE for that measure.
 * strong: curves, active chip, figures; soft: icon tile; wash: top of the screen gradient.
 */
export const metricColors = {
  heart: { strong: '#E0245E', soft: '#FDE7EE', wash: '#FFE4EB' },
  oxygen: { strong: '#2563EB', soft: '#E6EEFF', wash: '#E2ECFF' },
  temperature: { strong: '#E0661B', soft: '#FFF1E6', wash: '#FFEBDC' },
  sleep: { strong: '#6D5EF5', soft: '#ECEBFF', wash: '#ECE9FF' },
  activity: { strong: '#0E9F6E', soft: '#E3F6EE', wash: '#DCF4E9' },
} as const satisfies Record<HealthMetric, { strong: string; soft: string; wash: string }>;

export type MetricKey = keyof typeof metricColors;
