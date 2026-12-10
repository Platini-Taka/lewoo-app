import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { PressScale } from '@/shared/motion';
import { colors, shadows, usePlatformTokens, type ColorName } from '@/shared/theme';

import { Icon, type IconName } from './Icon';

/** `onDark`: translucent, on the call screen. `hangUp`: filled red (end a call). */
export type IconButtonVariant = 'plain' | 'surface' | 'tonal' | 'onDark' | 'hangUp';

export interface IconButtonProps {
  icon: IconName;
  /** Required: an icon alone says nothing to a screen reader. */
  accessibilityLabel: string;
  onPress?: () => void;
  variant?: IconButtonVariant;
  disabled?: boolean;
  iconColor?: ColorName;
  /** Diameter; never below the platform touch target. */
  size?: number;
  /** For on / off controls (microphone, camera): read as "selected". */
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
}

const backgrounds: Record<IconButtonVariant, string> = {
  plain: colors.transparent,
  surface: colors.surface,
  tonal: colors.primaryLight,
  onDark: colors.callControl,
  hangUp: colors.sos,
};

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'plain',
  disabled = false,
  iconColor,
  size,
  selected,
  style,
}: IconButtonProps) {
  const { minTouchTarget } = usePlatformTokens();
  const diameter = Math.max(minTouchTarget, size ?? 0);
  const onColor = variant === 'onDark' || variant === 'hangUp';
  const color: ColorName = iconColor ?? (variant === 'tonal' ? 'primaryDark' : onColor ? 'onCall' : 'text');

  return (
    <PressScale style={style}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={selected === undefined ? { disabled } : { disabled, selected }}
        android_ripple={{ color: colors.border, borderless: true }}
        style={({ pressed }) => [
          styles.base,
          variant === 'surface' ? shadows.sm : null,
          {
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            backgroundColor: backgrounds[variant],
            opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
          },
        ]}
      >
        <Icon name={icon} size={diameter > 52 ? 26 : 22} color={color} />
      </Pressable>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
