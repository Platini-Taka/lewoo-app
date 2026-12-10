import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';
import { AppText } from '@/shared/ui';

const CORNER = 40;
const STROKE = 5;

/** Stylised QR scan frame (four corners and a green line). No camera in this phase. */
export function ScanFrame() {
  const { t } = useTranslation();
  return (
    <View style={styles.frame} accessible accessibilityRole="image" accessibilityLabel={t('linkWatch.scanA11y')}>
      <View style={styles.target}>
        <View style={[styles.corner, styles.topLeft]} />
        <View style={[styles.corner, styles.topRight]} />
        <View style={[styles.corner, styles.bottomLeft]} />
        <View style={[styles.corner, styles.bottomRight]} />
        <View style={styles.line} />
      </View>
      <AppText variant="caption" style={styles.hint} align="center">
        {t('linkWatch.scanHint')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: 270,
    borderRadius: 24,
    backgroundColor: colors.androidOnActivePill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  target: { width: 180, height: 180 },
  corner: { position: 'absolute', width: CORNER, height: CORNER, borderColor: colors.onPrimary },
  topLeft: { left: 0, top: 0, borderLeftWidth: STROKE, borderTopWidth: STROKE, borderTopLeftRadius: 12 },
  topRight: { right: 0, top: 0, borderRightWidth: STROKE, borderTopWidth: STROKE, borderTopRightRadius: 12 },
  bottomLeft: { left: 0, bottom: 0, borderLeftWidth: STROKE, borderBottomWidth: STROKE, borderBottomLeftRadius: 12 },
  bottomRight: {
    right: 0,
    bottom: 0,
    borderRightWidth: STROKE,
    borderBottomWidth: STROKE,
    borderBottomRightRadius: 12,
  },
  line: { position: 'absolute', left: 14, right: 14, top: 88, height: 3, borderRadius: 2, backgroundColor: colors.safeBright },
  hint: { position: 'absolute', bottom: spacing.md, left: 0, right: 0, color: colors.scanHint },
});
