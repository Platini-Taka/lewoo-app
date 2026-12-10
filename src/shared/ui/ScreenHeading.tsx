import { StyleSheet, View } from 'react-native';

import { usePlatformTokens } from '@/shared/theme';

import { AppText } from './AppText';

/** Screen title (iOS large title / Android title) with an optional line under it. */
export function ScreenHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  const tokens = usePlatformTokens();
  return (
    <View style={styles.heading}>
      <AppText variant={tokens.header.titleVariant} accessibilityRole="header">
        {title}
      </AppText>
      {subtitle ? <AppText color="textSecondary">{subtitle}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 6 },
});
