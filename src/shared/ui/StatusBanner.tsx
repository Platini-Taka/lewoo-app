import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing, type ColorName } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

export type StatusBannerTone = 'safe' | 'info' | 'warning';

const tones: Record<StatusBannerTone, { background: string; dot: string; text: ColorName; icon: IconName }> = {
  safe: { background: colors.safeBackground, dot: colors.safe, text: 'safeText', icon: 'checkmark' },
  info: { background: colors.primaryLight, dot: colors.primary, text: 'primaryDark', icon: 'information' },
  warning: { background: colors.warningBackground, dot: colors.warning, text: 'warning', icon: 'alert' },
};

/** One-line status ("Watch connected · first position received 10 s ago"). */
export function StatusBanner({ message, tone = 'safe' }: { message: string; tone?: StatusBannerTone }) {
  const look = tones[tone];
  return (
    <View style={[styles.box, { backgroundColor: look.background }]} accessibilityRole="summary">
      <View style={[styles.dot, { backgroundColor: look.dot }]}>
        <Icon name={look.icon} size={18} color="onPrimary" />
      </View>
      <AppText variant="bodyStrong" color={look.text} style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: 14,
    borderRadius: radius.md + 2,
  },
  dot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
});
