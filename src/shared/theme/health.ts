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
  /** Text on a light indigo background (chosen channel). */
  brandDark: '#3730A3',
  /** Status "usual". */
  ok: '#08765A',
  /** Status "to watch". */
  watch: '#B45309',
  demoBg: '#FFF1E6',
  demoInk: '#92400E',
  /** Shadows and translucent tracks are drawn from the ink colour. */
  shadow: '#14183A',
  /** Safety line: dot when the child is safe / when the watch is offline. */
  safeDot: '#4FD69C',
  offlineDot: '#FFB547',
  /** Chevrons (decorative). */
  chevron: '#A5A8C4',
  offlineChevron: '#D9A066',
  /** Measure the watch cannot take: dashed tile and greyed name. */
  unmeasuredBorder: '#C9CBD8',
  unmeasuredName: '#6B7089',
  /** "About this measure" card. */
  aboutBg: '#F4F5FA',
  aboutText: '#3A3F5C',
  /** Outline button border. */
  outline: '#DADCE6',
  /** Child initials in the switcher. */
  avatars: [
    { bg: '#ECEBFF', ink: '#4F46E5' },
    { bg: '#FFE7E0', ink: '#B3361A' },
  ],
  /** Big heart: radial gradient, glow and its rings. */
  heart: { light: '#FF9DB0', mid: '#F23B62', dark: '#B8123F', glow: '#FF3D6A' },
} as const;

/**
 * One colour per measure, used EVERYWHERE for that measure.
 * strong: curves, bars, rings; ink: text, active chip, icons, rails and gauge (darker, readable);
 * soft: icon tile; wash: top of the screen gradient.
 */
export const metricColors = {
  heart: { strong: '#E0245E', ink: '#D92D5A', soft: '#FDE7EE', wash: '#FFE4EB' },
  oxygen: { strong: '#2563EB', ink: '#2563EB', soft: '#E6EEFF', wash: '#E2ECFF' },
  temperature: { strong: '#E0661B', ink: '#C2410C', soft: '#FFF1E6', wash: '#FFEBDC' },
  sleep: { strong: '#6D5EF5', ink: '#4F46E5', soft: '#ECEBFF', wash: '#ECE9FF' },
  activity: { strong: '#0E9F6E', ink: '#08765A', soft: '#E3F6EE', wash: '#DCF4E9' },
} as const satisfies Record<HealthMetric, { strong: string; ink: string; soft: string; wash: string }>;

export type MetricKey = keyof typeof metricColors;

/** "#RRGGBB" + opacity (0–1) → "#RRGGBBAA". */
export function withAlpha(hex: string, opacity: number): string {
  const alpha = Math.round(Math.min(1, Math.max(0, opacity)) * 255)
    .toString(16)
    .padStart(2, '0');
  return `${hex}${alpha}`;
}
