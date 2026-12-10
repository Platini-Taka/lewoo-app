import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { formatClock } from '@/shared/lib/dates';
import { colors, fontFamily, shadows, spacing } from '@/shared/theme';
import { AppText, Icon } from '@/shared/ui';

/** Stylised watch with two status bubbles. Drawn with views only (no image). */
export function WelcomeIllustration() {
  const { t, i18n } = useTranslation();
  // Time on the watch face: the current time when the screen opens.
  const [time] = useState(() => formatClock(new Date().toISOString(), i18n.language));

  return (
    <View style={styles.frame} accessible accessibilityRole="image" accessibilityLabel={t('welcome.illustrationLabel')}>
      <View style={[styles.blob, styles.mint]} />
      <View style={[styles.blob, styles.peach]} />
      <View style={styles.watchSlot}>
        <View style={[styles.watch, shadows.md]}>
          <Icon name="heart" size={34} color="watchHeart" />
          <AppText variant="headline" color="onPrimary" style={styles.time}>
            {time}
          </AppText>
        </View>
      </View>
      <View style={[styles.bubble, styles.bubbleTop, shadows.sm]}>
        <Icon name="checkmark" size={16} color="safeText" />
        <AppText variant="label" color="safeText" style={styles.bubbleText}>
          {t('welcome.atSchool')}
        </AppText>
      </View>
      <View style={[styles.bubble, styles.bubbleBottom, shadows.sm]}>
        <Icon name="mic-outline" size={16} color="primaryDark" />
        <AppText variant="label" color="primaryDark" style={styles.bubbleText}>
          {t('welcome.voiceReceived')}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: 250,
    borderRadius: 28,
    backgroundColor: colors.primaryLight,
    overflow: 'hidden',
  },
  blob: { position: 'absolute' },
  mint: { left: -40, top: 150, width: 200, height: 200, borderRadius: 100, backgroundColor: colors.illustrationMint },
  peach: { right: -30, top: -40, width: 160, height: 160, borderRadius: 80, backgroundColor: colors.illustrationPeach },
  watchSlot: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  watch: {
    width: 128,
    height: 150,
    borderRadius: 34,
    borderWidth: 6,
    borderColor: colors.watchBezel,
    backgroundColor: colors.primaryDeep,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  time: { fontFamily: fontFamily.extraBold },
  bubble: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 14,
    backgroundColor: colors.surface,
    maxWidth: '70%',
  },
  bubbleTop: { left: 24, top: 32 },
  bubbleBottom: { right: 20, bottom: 30 },
  bubbleText: { fontFamily: fontFamily.bold, flexShrink: 1 },
});
