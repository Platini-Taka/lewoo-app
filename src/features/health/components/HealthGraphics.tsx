import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { HeartBeat } from '@/shared/motion';
import { fontFamily, healthColors, metricColors, type MetricKey } from '@/shared/theme';

import type { MetricStatus } from '../types';

/* Drawings of the health screens (react-native-svg), measured on the mockup. */

const HEART_PATH = 'M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z';
const HEART_CENTER = '12, 13.6';

/**
 * Home hero when the watch measures the heart: a filled heart (radial gradient), a soft glow,
 * a white shine, two larger outlines, and the figure in the middle. Beats slowly (1 → 1.04).
 */
export function BigHeart({
  value,
  unitLabel,
  accessibilityLabel,
}: {
  value: string;
  unitLabel: string;
  accessibilityLabel: string;
}) {
  const { strong } = metricColors.heart;
  const colors = healthColors.heart;
  return (
    <HeartBeat>
      <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
        <Svg width={160} height={142} viewBox="1.2 3.2 21.6 19.2">
          <Defs>
            <RadialGradient id="bigHeart" cx="0.38" cy="0.3" r="0.85">
              <Stop offset="0" stopColor={colors.light} />
              <Stop offset="0.55" stopColor={colors.mid} />
              <Stop offset="1" stopColor={colors.dark} />
            </RadialGradient>
          </Defs>
          <G scale={1.24} origin={HEART_CENTER}>
            <Path d={HEART_PATH} fill="none" stroke={strong} strokeOpacity={0.16} strokeWidth={0.23 / 1.24} />
          </G>
          <G scale={1.12} origin={HEART_CENTER}>
            <Path d={HEART_PATH} fill="none" stroke={strong} strokeOpacity={0.3} strokeWidth={0.25 / 1.12} />
          </G>
          {/* Glow: a slightly larger, translucent heart behind (no blur filter on every device). */}
          <G scale={1.05} origin={HEART_CENTER}>
            <Path d={HEART_PATH} fill={colors.glow} opacity={0.3} />
          </G>
          <Path d={HEART_PATH} fill="url(#bigHeart)" />
          <Ellipse
            cx="9"
            cy="9.6"
            rx="2.2"
            ry="1.2"
            rotation={-28}
            origin="9, 9.6"
            fill={healthColors.surface}
            fillOpacity={0.35}
          />
          <SvgText
            x="12"
            y="14.4"
            textAnchor="middle"
            fontSize={5.6}
            fontFamily={fontFamily.extraBold}
            fill={healthColors.surface}
            letterSpacing={-0.2}
          >
            {value}
          </SvgText>
          <SvgText
            x="12"
            y="16.5"
            textAnchor="middle"
            fontSize={1.5}
            fontFamily={fontFamily.extraBold}
            fill={healthColors.surface}
            fillOpacity={0.85}
            letterSpacing={0.1}
          >
            {unitLabel}
          </SvgText>
        </Svg>
      </View>
    </HeartBeat>
  );
}

/** Home hero without heart sensor: 140 px ring, 16 px thick, value and unit in the middle. */
export function BigRing({
  metric,
  progress,
  value,
  unitLabel,
  accessibilityLabel,
}: {
  metric: MetricKey;
  progress: number;
  value: string;
  unitLabel: string;
  accessibilityLabel: string;
}) {
  const size = 140;
  const stroke = 16;
  const r = (size - stroke) / 2 - 4;
  const circumference = 2 * Math.PI * r;
  const ratio = Math.min(1, Math.max(0, progress));
  const color = metricColors[metric].strong;
  const c = size / 2;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
    >
      <Svg width={size} height={size}>
        <Circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeOpacity={0.14} strokeWidth={stroke} />
        {ratio > 0 ? (
          <Circle
            cx={c}
            cy={c}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${circumference * ratio} ${circumference}`}
            rotation={-90}
            origin={`${c}, ${c}`}
          />
        ) : null}
        <SvgText
          x={c}
          y={c + 6}
          textAnchor="middle"
          fontSize={34}
          fontFamily={fontFamily.extraBold}
          fill={healthColors.ink}
          letterSpacing={-1}
        >
          {value}
        </SvgText>
        <SvgText x={c} y={c + 26} textAnchor="middle" fontSize={13} fontFamily={fontFamily.bold} fill={healthColors.muted}>
          {unitLabel}
        </SvgText>
      </Svg>
    </View>
  );
}

export interface GaugeSegment {
  key: MetricKey;
  status: MetricStatus;
}

function arc(cx: number, cy: number, r: number, fromDeg: number, toDeg: number): string {
  const point = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return `${(cx + r * Math.cos(rad)).toFixed(1)} ${(cy + r * Math.sin(rad)).toFixed(1)}`;
  };
  return `M${point(fromDeg)} A${r} ${r} 0 0 1 ${point(toDeg)}`;
}

/**
 * 64 px half circle, one segment per measure: its colour when usual, orange when to watch,
 * grey dotted when the watch cannot take it. The count sits in the middle.
 */
export function RangeGauge({
  segments,
  label,
  accessibilityLabel,
}: {
  segments: readonly GaugeSegment[];
  label: string;
  accessibilityLabel: string;
}) {
  const count = Math.max(segments.length, 1);
  const span = 180 / count;
  const gap = 4;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Svg width={64} height={38} viewBox="0 0 64 38">
        {segments.map((segment, index) => {
          const d = arc(32, 32, 27, 180 + index * span + gap, 180 + (index + 1) * span - gap);
          if (segment.status === 'unmeasured') {
            return (
              <Path
                key={segment.key}
                d={d}
                fill="none"
                stroke={healthColors.unmeasuredBorder}
                strokeWidth={2}
                strokeDasharray="2 3"
                strokeLinecap="round"
              />
            );
          }
          const color = segment.status === 'watch' ? healthColors.watch : metricColors[segment.key].ink;
          return <Path key={segment.key} d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />;
        })}
        <SvgText x="32" y="36" textAnchor="middle" fontSize={15} fontFamily={fontFamily.extraBold} fill={healthColors.ink}>
          {label}
        </SvgText>
      </Svg>
    </View>
  );
}

const RAIL_WIDTH = 76;

/**
 * 76 × 10 rail: grey track, usual range at 32 % of the measure colour, dot for the current value.
 * `range` and `value` are positions on the rail, from 0 to 1 (see ratioBetween in rules.ts).
 */
export function RangeRail({
  metric,
  range,
  value,
  accessibilityLabel,
}: {
  metric: MetricKey;
  range: [number, number];
  value: number;
  accessibilityLabel: string;
}) {
  const color = metricColors[metric].ink;
  const x = (ratio: number) => ratio * RAIL_WIDTH;
  const valueX = railDotX(value);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Svg width={RAIL_WIDTH} height={10}>
        <Rect x="0" y="3" width={RAIL_WIDTH} height="4" rx="2" fill={healthColors.line} />
        <Rect
          x={x(range[0])}
          y="3"
          width={Math.max(4, x(range[1]) - x(range[0]))}
          height="4"
          rx="2"
          fill={color}
          fillOpacity={0.32}
        />
        <Circle testID="rail-dot" cx={valueX} cy="5" r="4" fill={color} stroke={healthColors.surface} strokeWidth={2} />
      </Svg>
    </View>
  );
}

/** Centre of the value dot on a rail, kept inside the rail (4 px dot radius). */
export function railDotX(ratio: number): number {
  return Math.min(RAIL_WIDTH - 4, Math.max(4, ratio * RAIL_WIDTH));
}

/** Same format, filled bar (activity goal). */
export function ProgressRail({
  metric,
  progress,
  accessibilityLabel,
}: {
  metric: MetricKey;
  progress: number;
  accessibilityLabel: string;
}) {
  const width = Math.min(1, Math.max(0, progress)) * RAIL_WIDTH;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.min(1, Math.max(0, progress)) * 100) }}
    >
      <Svg width={RAIL_WIDTH} height={10}>
        <Rect x="0" y="3" width={RAIL_WIDTH} height="4" rx="2" fill={healthColors.line} />
        {width > 0 ? <Rect x="0" y="3" width={Math.max(4, width)} height="4" rx="2" fill={metricColors[metric].strong} /> : null}
      </Svg>
    </View>
  );
}
