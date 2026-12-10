import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, spacing, type ColorName } from '@/shared/theme';
import { AppText } from '@/shared/ui';

import { passwordStrength, type PasswordStrength } from '../rules';

const LEVELS: Record<PasswordStrength, { bars: number; color: string; text: ColorName }> = {
  weak: { bars: 1, color: colors.warning, text: 'warning' },
  medium: { bars: 2, color: colors.primary, text: 'primaryDark' },
  strong: { bars: 3, color: colors.safe, text: 'safeText' },
};

/** Three bars + a word. Hidden while the password is empty. */
export function PasswordStrengthMeter({ password }: { password: string }) {
  const { t } = useTranslation();
  const strength = passwordStrength(password);
  if (!strength) return null;
  const level = LEVELS[strength];
  const label = t('signUp.strength.label', { level: t(`signUp.strength.${strength}`) });

  return (
    <View style={styles.row} accessible accessibilityLabel={label} accessibilityLiveRegion="polite">
      <View style={styles.bars}>
        {[0, 1, 2].map((index) => (
          <View
            key={index}
            style={[styles.bar, { backgroundColor: index < level.bars ? level.color : colors.border }]}
          />
        ))}
      </View>
      <AppText variant="small" color={level.text}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: -spacing.sm },
  bars: { flexDirection: 'row', gap: spacing.xs, width: 96 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
});
