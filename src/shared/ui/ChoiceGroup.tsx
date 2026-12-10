import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fontFamily, radius, spacing, usePlatformTokens } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

export interface ChoiceOption<T extends string> {
  value: T;
  label: string;
}

export interface ChoiceGroupProps<T extends string> {
  label: string;
  options: readonly ChoiceOption<T>[];
  value: T | null | undefined;
  onChange: (value: T) => void;
  /** fill: equal-width boxes (operator). pills: rounded, sized to the label (relation). */
  layout?: 'fill' | 'pills';
  helper?: string;
  error?: string;
}

/** Single choice among a few options, shown as selectable boxes. */
export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  layout = 'fill',
  helper,
  error,
}: ChoiceGroupProps<T>) {
  const { minTouchTarget } = usePlatformTokens();
  const fill = layout === 'fill';
  const message = error ?? helper;

  return (
    <View style={styles.wrapper}>
      <AppText variant="label" color="textStrong" accessibilityElementsHidden importantForAccessibility="no">
        {label}
      </AppText>
      <View style={[styles.row, fill ? null : styles.wrap]} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected, checked: selected }}
              style={({ pressed }) => [
                styles.option,
                fill ? styles.fill : styles.pill,
                {
                  minHeight: minTouchTarget,
                  borderWidth: selected ? 2 : 1.5,
                  borderColor: selected ? colors.primary : error ? colors.warning : colors.border,
                  backgroundColor: selected ? colors.primaryLight : colors.surface,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <AppText
                variant="label"
                color={selected ? 'primaryDark' : 'text'}
                align="center"
                style={{ fontFamily: selected ? fontFamily.bold : fontFamily.semiBold }}
                numberOfLines={2}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {message ? (
        <View style={styles.message} accessibilityLiveRegion={error ? 'polite' : 'none'}>
          {error ? <Icon name="alert-circle-outline" size={16} color="warning" /> : null}
          <AppText variant="small" color={error ? 'warning' : 'textSecondary'} style={styles.messageText}>
            {message}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  wrap: { flexWrap: 'wrap' },
  option: { alignItems: 'center', justifyContent: 'center' },
  fill: { flex: 1, borderRadius: radius.md, paddingHorizontal: spacing.sm },
  pill: { borderRadius: radius.lg, paddingHorizontal: spacing.lg },
  message: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
  messageText: { flex: 1 },
});
