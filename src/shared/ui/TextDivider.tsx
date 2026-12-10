import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';

import { AppText } from './AppText';

/** Horizontal rule with a word in the middle ("or"). */
export function TextDivider({ label }: { label: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  line: { flex: 1, height: StyleSheet.hairlineWidth * 2, backgroundColor: colors.border },
});
