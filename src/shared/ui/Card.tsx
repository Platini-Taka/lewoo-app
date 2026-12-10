import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing, type SpacingName } from '@/shared/theme';

export interface CardProps {
  children: ReactNode;
  /** Inner padding. Use "none" for lists of ListRow that draw their own padding. */
  padding?: SpacingName;
  /** Highlighted card (primary background), e.g. the watch summary. */
  tone?: 'surface' | 'primary';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Card({ children, padding = 'lg', tone = 'surface', style, accessibilityLabel }: CardProps) {
  return (
    <View
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.card,
        {
          padding: spacing[padding],
          backgroundColor: tone === 'primary' ? colors.primary : colors.surface,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    overflow: 'hidden',
  },
});
