import { StyleSheet, View } from 'react-native';

import { colors, fontFamily, spacing, type ColorName } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type BadgeTone = 'safe' | 'warning' | 'sos' | 'info' | 'neutral';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
}

// Every pair below is ≥ 4.5:1.
const tones: Record<BadgeTone, { background: string; foreground: ColorName }> = {
  safe: { background: colors.safeBackground, foreground: 'safeText' },
  warning: { background: colors.warningBackground, foreground: 'warning' },
  sos: { background: colors.sosBackground, foreground: 'sos' },
  info: { background: colors.primaryLight, foreground: 'primaryDark' },
  neutral: { background: colors.surfaceMuted, foreground: 'textStrong' },
};

/** Read-only status label ("Safe", "Low battery"). */
export function Badge({ label, tone = 'neutral', icon }: BadgeProps) {
  const look = tones[tone];
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={label}
      style={[styles.badge, { backgroundColor: look.background }]}
    >
      {icon ? <Icon name={icon} size={14} color={look.foreground} /> : null}
      <AppText variant="caption" color={look.foreground} style={styles.label}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  label: {
    fontFamily: fontFamily.bold,
  },
});
