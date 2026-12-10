import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fontFamily, shadows, spacing, usePlatformTokens } from '@/shared/theme';

import { AppText } from './AppText';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Name of the whole group, e.g. "Location frequency". */
  accessibilityLabel: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) {
  const { segmentRadius } = usePlatformTokens();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { borderRadius: segmentRadius }]}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ selected, checked: selected }}
            hitSlop={{ top: 4, bottom: 4 }}
            style={[
              styles.segment,
              { borderRadius: segmentRadius },
              selected ? [styles.selected, shadows.sm] : null,
            ]}
          >
            <AppText
              variant="label"
              color={selected ? 'text' : 'textSecondary'}
              align="center"
              style={selected ? styles.selectedLabel : styles.label}
              numberOfLines={2}
            >
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: spacing.xs,
    backgroundColor: colors.surfaceSunken,
  },
  segment: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  selected: {
    backgroundColor: colors.surface,
  },
  label: { fontFamily: fontFamily.semiBold },
  selectedLabel: { fontFamily: fontFamily.bold },
});
