import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fontFamily, shadows, spacing, usePlatformTokens, type ColorName } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  /** Leading element, e.g. an Avatar (iOS child selector). */
  leading?: ReactNode;
  icon?: IconName;
  /** Defaults to the label. */
  accessibilityLabel?: string;
}

/**
 * Selectable chip (child selector, filters).
 * iOS: rounded pill, filled when selected. Android: Material filter chip with a check mark.
 */
export function Chip({ label, selected = false, onPress, leading, icon, accessibilityLabel }: ChipProps) {
  const tokens = usePlatformTokens();
  const height = tokens.isAndroid ? 36 : 40;
  const slop = Math.max(0, (tokens.minTouchTarget - height) / 2);

  let background: string;
  let foreground: ColorName;
  let borderColor: string;
  if (tokens.isAndroid) {
    background = selected ? colors.androidActivePill : colors.transparent;
    foreground = selected ? 'androidOnActivePill' : 'text';
    borderColor = selected ? colors.androidActivePill : colors.androidOutline;
  } else {
    background = selected ? colors.primary : colors.surface;
    foreground = selected ? 'onPrimary' : 'text';
    borderColor = background;
  }

  const showCheck = tokens.isAndroid && selected;

  return (
    <Pressable
      onPress={onPress}
      hitSlop={{ top: slop, bottom: slop }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      android_ripple={{ color: colors.border }}
      style={({ pressed }) => [
        styles.chip,
        tokens.isIos && !selected ? shadows.sm : null,
        {
          height,
          borderRadius: tokens.chipRadius,
          backgroundColor: background,
          borderColor,
          paddingLeft: leading && tokens.isIos ? 6 : 14,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.content}>
        {showCheck ? <Icon name="checkmark" size={18} color={foreground} /> : null}
        {leading && tokens.isIos ? leading : null}
        {icon ? <Icon name={icon} size={18} color={foreground} /> : null}
        <AppText
          variant="label"
          color={foreground}
          style={selected ? styles.selectedLabel : styles.label}
          numberOfLines={1}
        >
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    justifyContent: 'center',
    paddingRight: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: { fontFamily: fontFamily.semiBold },
  selectedLabel: { fontFamily: fontFamily.bold },
});
