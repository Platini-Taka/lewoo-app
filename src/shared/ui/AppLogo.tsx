import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, fontFamily, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

/** Heart mark + app name. */
export function AppLogo() {
  const { t } = useTranslation();
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel={t('app.name')}>
      <View style={styles.mark}>
        <Icon name="heart" size={20} color="onPrimary" />
      </View>
      <AppText variant="subtitle" style={styles.name}>
        {t('app.name')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 2 },
  mark: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontFamily: fontFamily.extraBold },
});
