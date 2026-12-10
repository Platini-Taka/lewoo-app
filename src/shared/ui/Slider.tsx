import { useRef, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { colors, shadows, usePlatformTokens } from '@/shared/theme';

export interface SliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  accessibilityLabel: string;
  /** Spoken value, e.g. "300 m". */
  valueText: string;
}

const THUMB = 26;

function clampToStep(raw: number, min: number, max: number, step: number): number {
  const stepped = Math.round((raw - min) / step) * step + min;
  return Math.min(max, Math.max(min, stepped));
}

/** Horizontal slider (drag or tap). Screen readers adjust it with swipe up / down. */
export function Slider({ value, min, max, step, onChange, accessibilityLabel, valueText }: SliderProps) {
  const { minTouchTarget } = usePlatformTokens();
  const [width, setWidth] = useState(0);
  const trackX = useRef(0);
  const ratio = max > min ? (value - min) / (max - min) : 0;

  const fromX = (x: number) => clampToStep(min + (x / Math.max(1, width)) * (max - min), min, max, step);

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min, max, now: value, text: valueText }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'increment') onChange(Math.min(max, value + step));
        if (event.nativeEvent.actionName === 'decrement') onChange(Math.max(min, value - step));
      }}
      onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.hitArea, { height: minTouchTarget }]}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(event: GestureResponderEvent) => {
        trackX.current = event.nativeEvent.pageX - event.nativeEvent.locationX;
        onChange(fromX(event.nativeEvent.locationX));
      }}
      onResponderMove={(event: GestureResponderEvent) => onChange(fromX(event.nativeEvent.pageX - trackX.current))}
    >
      <View style={styles.track} pointerEvents="none">
        <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
      </View>
      <View
        pointerEvents="none"
        style={[styles.thumb, shadows.sm, { left: ratio * width - THUMB / 2, top: (minTouchTarget - THUMB) / 2 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hitArea: { justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceSunken, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: colors.primary },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
  },
});
