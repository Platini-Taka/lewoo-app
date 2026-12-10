import { StyleSheet, View } from 'react-native';

import { colors, fontFamily, type ColorName } from '@/shared/theme';

import { AppText } from './AppText';

export type AvatarTone = 'primary' | 'peach' | 'neutral' | 'inverse';

export interface AvatarProps {
  /** Person's name: the avatar shows its first letter. No photos (privacy). */
  name: string;
  size?: number;
  tone?: AvatarTone;
  /** Hide from screen readers when the name is already read next to it. */
  decorative?: boolean;
}

const tones: Record<AvatarTone, { background: string; foreground: ColorName }> = {
  primary: { background: colors.primary, foreground: 'onPrimary' },
  peach: { background: colors.accentPeach, foreground: 'accentPeachText' },
  neutral: { background: colors.surfaceMuted, foreground: 'textStrong' },
  /** White disc on a primary background (selected chip). */
  inverse: { background: colors.surface, foreground: 'primary' },
};

export function initialOf(name: string): string {
  const first = Array.from(name.trim())[0];
  return first ? first.toLocaleUpperCase() : '?';
}

export function Avatar({ name, size = 40, tone = 'primary', decorative = false }: AvatarProps) {
  const look = tones[tone];
  return (
    <View
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : 'image'}
      accessibilityLabel={decorative ? undefined : name}
      importantForAccessibility={decorative ? 'no-hide-descendants' : 'yes'}
      accessibilityElementsHidden={decorative}
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: look.background },
      ]}
    >
      <AppText
        color={look.foreground}
        style={{ fontFamily: fontFamily.extraBold, fontSize: size * 0.42, lineHeight: size * 0.55 }}
        allowFontScaling={false}
      >
        {initialOf(name)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
