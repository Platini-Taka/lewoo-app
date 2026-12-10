import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { PressScale } from '@/shared/motion';
import { colors, spacing, usePlatformTokens, type ColorName } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'sos';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  /** Stretch to the parent's width (default) or hug the label. */
  fullWidth?: boolean;
  /**
   * compact: smaller text, icon and padding, label kept on one line (it shrinks slightly
   * instead of wrapping). For several buttons sharing one row.
   */
  size?: 'regular' | 'compact';
  /** Defaults to the label. */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

const variants: Record<
  ButtonVariant,
  { background: string; foreground: ColorName; border: string; ripple: string }
> = {
  primary: { background: colors.primary, foreground: 'onPrimary', border: colors.primary, ripple: colors.primaryDark },
  secondary: { background: colors.surfaceMuted, foreground: 'text', border: colors.surfaceMuted, ripple: colors.border },
  // White with a light border ("I already have an account", "Continue with Apple").
  outline: { background: colors.surface, foreground: 'text', border: colors.border, ripple: colors.surfaceMuted },
  // Outlined red, as "Turn off remotely" in the mockups. Red stays reserved for SOS / destructive actions.
  danger: { background: colors.transparent, foreground: 'sos', border: colors.sosBorder, ripple: colors.sosBackground },
  // Filled red: only for the SOS screen's main action ("Call Nathan").
  sos: { background: colors.sos, foreground: 'onPrimary', border: colors.sos, ripple: colors.sosDark },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  fullWidth = true,
  size = 'regular',
  accessibilityLabel,
  accessibilityHint,
  style,
}: ButtonProps) {
  const tokens = usePlatformTokens();
  const look = variants[variant];
  const inactive = disabled || loading;
  const compact = size === 'compact';

  return (
    <PressScale style={[fullWidth ? styles.full : styles.hug, style]}>
      <Pressable
        onPress={onPress}
        disabled={inactive}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: inactive, busy: loading }}
        android_ripple={{ color: look.ripple }}
        style={({ pressed }) => [
          styles.base,
          compact ? [styles.compact, { minHeight: tokens.minTouchTarget }] : null,
          {
            borderRadius: tokens.buttonRadius,
            backgroundColor: look.background,
            borderColor: look.border,
            opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator color={colors[look.foreground]} />
        ) : (
          <View style={[styles.content, compact ? styles.compactContent : null]}>
            {icon ? <Icon name={icon} size={compact ? 16 : 18} color={look.foreground} /> : null}
            {compact ? (
              <AppText
                variant="buttonSmall"
                color={look.foreground}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                style={styles.label}
              >
                {label}
              </AppText>
            ) : (
              // Wraps instead of being cut when the system text size is large.
              <AppText variant="button" color={look.foreground} align="center" style={styles.label}>
                {label}
              </AppText>
            )}
          </View>
        )}
      </Pressable>
    </PressScale>
  );
}

const styles = StyleSheet.create({
  full: { alignSelf: 'stretch' },
  hug: { alignSelf: 'flex-start' },
  base: {
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  label: { flexShrink: 1 },
  compact: { paddingHorizontal: spacing.sm },
  compactContent: { gap: spacing.xs },
});
