import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { PressScale } from '@/shared/motion';
import { colors, shadows, usePlatformTokens, type ColorName } from '@/shared/theme';

import { Icon, type IconName } from './Icon';

export type IconButtonVariant = 'plain' | 'surface' | 'tonal';

export interface IconButtonProps {
  icon: IconName;
  /** Required: an icon alone says nothing to a screen reader. */
  accessibilityLabel: string;
  onPress?: () => void;
  variant?: IconButtonVariant;
  disabled?: boolean;
  iconColor?: ColorName;
  style?: StyleProp<ViewStyle>;
}

const backgrounds: Record<IconButtonVariant, string> = {
  plain: colors.transparent,
  surface: colors.surface,
  tonal: colors.primaryLight,
};

export function IconButton({
  icon,
  accessibilityLabel,
  onPress,
  variant = 'plain',
  disabled = false,
  iconColor,
  style,
}: IconButtonProps) {
  const { minTouchTarget } = usePlatformTokens();
  const color: ColorName = iconColor ?? (variant === 'tonal' ? 'primaryDark' : 'text');

  return (
    <PressScale style={style}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        android_ripple={{ color: colors.border, borderless: true }}
        style={({ pressed }) => [
          styles.base,
          variant === 'surface' ? shadows.sm : null,
          {
            width: minTouchTarget,
            height: minTouchTarget,
            borderRadius: minTouchTarget / 2,
            backgroundColor: backgrounds[variant],
            opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
          },
        ]}
      >
        <Icon name={icon} size={22} color={color} />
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
