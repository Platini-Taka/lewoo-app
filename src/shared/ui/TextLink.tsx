import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { usePlatformTokens, type TextVariant } from '@/shared/theme';

import { AppText } from './AppText';

export interface TextLinkProps {
  label: string;
  onPress: () => void;
  variant?: TextVariant;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

/** Text button in the primary colour ("Forgot password?"), with a full touch target. */
export function TextLink({ label, onPress, variant = 'bodyStrong', accessibilityHint, style }: TextLinkProps) {
  const { minTouchTarget } = usePlatformTokens();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityHint={accessibilityHint}
      hitSlop={4}
      style={({ pressed }) => [styles.link, { minHeight: minTouchTarget, opacity: pressed ? 0.6 : 1 }, style]}
    >
      <AppText variant={variant} color="primary">
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { justifyContent: 'center' },
});
