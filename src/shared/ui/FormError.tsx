import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

/** Error returned by the server for a whole form (wrong password, wrong code…). Orange: red is for SOS. */
export function FormError({ message }: { message: string | undefined }) {
  if (!message) return null;
  return (
    <View style={styles.box} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Icon name="alert-circle-outline" size={20} color="warning" />
      <AppText variant="bodyStrong" color="warning" style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.warningBackground,
  },
  text: { flex: 1 },
});
