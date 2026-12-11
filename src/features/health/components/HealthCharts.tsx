import { View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { DrawIn } from '@/shared/motion';
import { fontFamily, healthColors, metricColors, type MetricKey } from '@/shared/theme';

/* Charts of the detail screens, drawn like the mockup. */

interface Point {
  x: number;
  y: number;
}

/** Smooth curve through every point (Catmull-Rom turned into cubic Bézier curves). */
export function smoothPath(points: readonly Point[]): string {
  if (points.length === 0) return '';
  const first = points[0]!;
  let d = `M${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] ?? points[i]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function minutesOf(hhmm: string): number {
  const [h = '0', m = '0'] = hhmm.split(':');
  return Number(h) * 60 + Number(m);
}

export interface DayChartProps {
  metric: MetricKey;
  width: number;
  /** Points of the day, "HH:MM" and value. */
  points: readonly { time: string; value: number }[];
  usualRange?: readonly [number, number];
  /** "6 h", "16 h 40": formats a "HH:MM" label. */
  formatTime: (hhmm: string) => string;
  accessibilityLabel: string;
}

const DAY_HEIGHT = 104;
const PLOT_TOP = 16;
const PLOT_BOTTOM = 72;
const AREA_BOTTOM = 82;

/**
 * Curve of the day: 2.6 px line in the measure colour with a 15 % glow under it, gradient area,
 * band of the usual range between two dotted lines, white end dot ringed with colour, hours below.
 * Draws itself from left to right in 600 ms (DrawIn).
 */
export function DayChart({ metric, width, points, usualRange, formatTime, accessibilityLabel }: DayChartProps) {
  const color = metricColors[metric].strong;
  if (points.length < 2) return null;

  const times = points.map((point) => minutesOf(point.time));
  const start = times[0]!;
  const end = times[times.length - 1]!;
  const values = points.map((point) => point.value);
  const low = Math.min(...values, usualRange?.[0] ?? Infinity);
  const high = Math.max(...values, usualRange?.[1] ?? -Infinity);
  const spread = high - low || 1;

  const xOf = (minutes: number) => ((minutes - start) / (end - start || 1)) * width;
  const yOf = (value: number) => PLOT_BOTTOM - ((value - low) / spread) * (PLOT_BOTTOM - PLOT_TOP);
  const plotted = points.map((point, index) => ({ x: xOf(times[index]!), y: yOf(point.value) }));
  const line = smoothPath(plotted);
  const last = plotted[plotted.length - 1]!;

  // Hours: first point, every 3 hours, last point (the ones too close to it are dropped).
  const labels: { x: number; text: string; anchor: 'start' | 'middle' | 'end' }[] = [
    { x: 0, text: formatTime(points[0]!.time), anchor: 'start' },
  ];
  for (let hour = Math.floor(start / 60) + 3; hour * 60 < end; hour += 3) {
    const x = xOf(hour * 60);
    if (width - x > 48 && x > 36) labels.push({ x, text: formatTime(`${hour}:00`), anchor: 'middle' });
  }
  labels.push({ x: width, text: formatTime(points[points.length - 1]!.time), anchor: 'end' });

  const bandTop = usualRange ? yOf(usualRange[1]) : 0;
  const bandBottom = usualRange ? yOf(usualRange[0]) : 0;
  const gradientId = `day-${metric}`;

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <DrawIn style={{ width }}>
        <Svg width={width} height={DAY_HEIGHT}>
          <Defs>
            <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity={0.18} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          {usualRange ? (
            <>
              <Rect x="0" y={bandTop} width={width} height={Math.max(1, bandBottom - bandTop)} fill={color} fillOpacity={0.08} />
              <Line
                x1="0"
                y1={bandTop}
                x2={width}
                y2={bandTop}
                stroke={healthColors.shadow}
                strokeOpacity={0.2}
                strokeDasharray="2 4"
              />
              <Line
                x1="0"
                y1={bandBottom}
                x2={width}
                y2={bandBottom}
                stroke={healthColors.shadow}
                strokeOpacity={0.2}
                strokeDasharray="2 4"
              />
            </>
          ) : null}
          <Path d={`${line} L${width} ${AREA_BOTTOM} L0 ${AREA_BOTTOM} Z`} fill={`url(#${gradientId})`} />
          <Path d={line} fill="none" stroke={color} strokeOpacity={0.15} strokeWidth={7} strokeLinecap="round" />
          <Path d={line} fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={last.x} cy={last.y} r={9} fill={color} fillOpacity={0.18} />
          <Circle cx={last.x} cy={last.y} r={4.5} fill={healthColors.surface} stroke={color} strokeWidth={2.5} />
          {labels.map((label) => (
            <SvgText
              key={`${label.text}-${label.x}`}
              x={label.x}
              y="100"
              textAnchor={label.anchor}
              fontSize={11}
              fontFamily={fontFamily.semiBold}
              fill={healthColors.faint}
            >
              {label.text}
            </SvgText>
          ))}
        </Svg>
      </DrawIn>
    </View>
  );
}

export interface BarsChartProps {
  metric: MetricKey;
  width: number;
  bars: readonly { label: string; value: number }[];
  usualRange?: readonly [number, number];
  /** Value at the bottom of the bars (sleep: 6 h 30, in minutes). */
  axisStart: number;
  accessibilityLabel: string;
}

const BARS_HEIGHT = 84;
const BAR_BASE = 62;
const BAR_TOP = 14;

/** Top (y) of a bar: the axis starts at `axisStart`, not at 0, so differences stay visible. */
export function barTop(value: number, axisStart: number, ceiling: number): number {
  return BAR_BASE - ((value - axisStart) / (ceiling - axisStart || 1)) * (BAR_BASE - BAR_TOP);
}

/** Rounded bars: the last one full, the others at 30 %, with the same usual-range band. */
export function BarsChart({ metric, width, bars, usualRange, axisStart, accessibilityLabel }: BarsChartProps) {
  const color = metricColors[metric].strong;
  if (bars.length === 0) return null;
  const top = Math.max(...bars.map((bar) => bar.value), usualRange?.[1] ?? 0);
  const ceiling = top + (top - axisStart) * 0.08;
  const yOf = (value: number) => barTop(value, axisStart, ceiling);
  const slot = width / bars.length;
  const barWidth = Math.min(26, slot * 0.6);
  const bandTop = usualRange ? yOf(usualRange[1]) : 0;
  const bandBottom = usualRange ? yOf(usualRange[0]) : 0;

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Svg width={width} height={BARS_HEIGHT}>
        {usualRange ? (
          <Rect x="0" y={bandTop} width={width} height={Math.max(1, bandBottom - bandTop)} fill={color} fillOpacity={0.08} />
        ) : null}
        {bars.map((bar, index) => {
          const y = Math.min(BAR_BASE - 4, yOf(bar.value));
          return (
            <Rect
              key={`${bar.label}-${index}`}
              testID={`bar-${index}`}
              x={slot * index + (slot - barWidth) / 2}
              y={y}
              width={barWidth}
              height={BAR_BASE - y}
              rx={10}
              fill={color}
              fillOpacity={index === bars.length - 1 ? 1 : 0.3}
            />
          );
        })}
        {usualRange ? (
          <>
            <Line
              x1="0"
              y1={bandTop}
              x2={width}
              y2={bandTop}
              stroke={healthColors.shadow}
              strokeOpacity={0.2}
              strokeDasharray="2 4"
            />
            <Line
              x1="0"
              y1={bandBottom}
              x2={width}
              y2={bandBottom}
              stroke={healthColors.shadow}
              strokeOpacity={0.2}
              strokeDasharray="2 4"
            />
          </>
        ) : null}
        {bars.map((bar, index) => (
          <SvgText
            key={`label-${index}`}
            x={slot * index + slot / 2}
            y="80"
            textAnchor="middle"
            fontSize={11}
            fontFamily={fontFamily.semiBold}
            fill={healthColors.faint}
          >
            {bar.label}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}
