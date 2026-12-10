import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Element before the text: Avatar, Icon… */
  leading?: ReactNode;
  /** Element after the text: Toggle, Badge… */
  trailing?: ReactNode;
  /** Shows a chevron; defaults to true when the row is pressable. */
  showChevron?: boolean;
  onPress?: () => void;
  /** Line under the row (rows inside a Card). */
  divider?: boolean;
  /** Defaults to "title, subtitle". */
  accessibilityLabel?: string;
  /** Selected option in a list of choices (announced by screen readers). */
  selected?: boolean;
}

export function ListRow({
  title,
  subtitle,
  leading,
  trailing,
  showChevron,
  onPress,
  divider = false,
  accessibilityLabel,
  selected,
}: ListRowProps) {
  const chevron = showChevron ?? Boolean(onPress);
  const label = accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title);

  const content = (
    <>
      {leading}
      <View style={styles.text}>
        <AppText variant="bodyStrong">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing}
      {chevron ? <Icon name="chevron-forward" size={20} color="textSecondary" /> : null}
    </>
  );

  const rowStyle = [styles.row, divider ? styles.divider : null];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={selected === undefined ? undefined : { selected }}
        android_ripple={{ color: colors.divider }}
        style={({ pressed }) => [rowStyle, pressed ? styles.pressed : null]}
      >
        {content}
      </Pressable>
    );
  }

  // Not pressable: the text is read, and an interactive trailing (Toggle) stays focusable on its own.
  return <View style={rowStyle}>{content}</View>;
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 10,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  pressed: {
    opacity: 0.7,
  },
});
