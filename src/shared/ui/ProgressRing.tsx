import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors, type ColorName } from '@/shared/theme';

export interface ProgressRingProps {
  /** 0 to 1; values above 1 draw a full ring. */
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: ColorName;
  trackColor?: ColorName;
  /** What the ring means, read by screen readers ("78 % of the step goal"). */
  accessibilityLabel: string;
  /** Drawn in the middle of the ring. */
  children?: ReactNode;
}

/** Circular progress (activity goal). Starts at 12 o'clock, goes clockwise, rounded end. */
export function ProgressRing({
  progress,
  size = 180,
  strokeWidth = 14,
  color = 'primary',
  trackColor = 'primaryLight',
  accessibilityLabel,
  children,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0, progress));

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
    >
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors[trackColor]} strokeWidth={strokeWidth} fill="none" />
        {ratio > 0 ? (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors[color]}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={circumference * (1 - ratio)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </Svg>
      <View style={styles.center} pointerEvents="none">
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
