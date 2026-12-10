import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing, usePlatformTokens } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Plain text, or rich text (bold parts) built by the caller. */
  label: ReactNode;
  /** Read by screen readers when `label` is not a string. */
  accessibilityLabel?: string;
  description?: string;
  /** square: consent box. round: checklist step (green when done). */
  shape?: 'square' | 'round';
  error?: string;
}

export function Checkbox({
  checked,
  onChange,
  label,
  accessibilityLabel,
  description,
  shape = 'square',
  error,
}: CheckboxProps) {
  const { minTouchTarget } = usePlatformTokens();
  const round = shape === 'round';
  const size = round ? 28 : 22;
  const onColor = round ? colors.safe : colors.primary;

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() => onChange(!checked)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={accessibilityLabel ?? (typeof label === 'string' ? label : undefined)}
        accessibilityHint={description}
        style={({ pressed }) => [styles.row, { minHeight: minTouchTarget, opacity: pressed ? 0.7 : 1 }]}
      >
        <View
          style={[
            styles.box,
            {
              width: size,
              height: size,
              borderRadius: round ? size / 2 : 6,
              backgroundColor: checked ? onColor : colors.surface,
              borderColor: checked ? onColor : error ? colors.warning : colors.androidOutline,
            },
          ]}
        >
          {checked ? <Icon name="checkmark" size={round ? 18 : 16} color="onPrimary" /> : null}
        </View>
        <View style={styles.text}>
          {typeof label === 'string' ? (
            <AppText variant={round ? 'bodyStrong' : 'caption'} color={round ? 'text' : 'textStrong'}>
              {label}
            </AppText>
          ) : (
            label
          )}
          {description ? (
            <AppText variant="caption" color="textSecondary">
              {description}
            </AppText>
          ) : null}
        </View>
      </Pressable>
      {error ? (
        <View style={styles.error} accessibilityLiveRegion="polite">
          <Icon name="alert-circle-outline" size={16} color="warning" />
          <AppText variant="small" color="warning" style={styles.text}>
            {error}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingVertical: spacing.sm },
  box: { borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  text: { flex: 1, gap: 2 },
  error: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
});
