import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { fontFamily, healthColors, spacing, withAlpha } from '@/shared/theme';
import { Avatar, Chip, initialOf } from '@/shared/ui';

import type { Watch } from '../types';

export interface ChildSwitcherProps {
  watches: readonly Watch[];
  selectedId: string | undefined;
  onSelect: (watchId: string) => void;
  /** "+": add a watch. */
  onAdd?: () => void;
  /** "health": grey track, the active child is a white pill with a light shadow (health screens). */
  variant?: 'default' | 'health';
}

/** One chip per child; the selected child drives every tab. */
export function ChildSwitcher({ watches, selectedId, onSelect, onAdd, variant = 'default' }: ChildSwitcherProps) {
  const { t } = useTranslation();

  if (variant === 'health') {
    return (
      <View style={styles.track} accessibilityRole="tablist">
        {watches.map((watch, index) => {
          const active = watch.id === selectedId;
          const avatar = healthColors.avatars[index % healthColors.avatars.length]!;
          return (
            <Pressable
              key={watch.id}
              onPress={() => onSelect(watch.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={t('children.selectA11y', { name: watch.childName })}
              style={[styles.pill, active ? styles.pillActive : null]}
              hitSlop={4}
            >
              <View style={[styles.initial, { backgroundColor: avatar.bg }]}>
                <Text style={[styles.initialText, { color: avatar.ink }]} maxFontSizeMultiplier={1.3}>
                  {initialOf(watch.childName)}
                </Text>
              </View>
              <Text style={[styles.name, { color: active ? healthColors.ink : healthColors.muted }]} maxFontSizeMultiplier={1.6}>
                {watch.childName}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {watches.map((watch) => (
        <Chip
          key={watch.id}
          label={watch.childName}
          selected={watch.id === selectedId}
          onPress={() => onSelect(watch.id)}
          leading={<Avatar name={watch.childName} size={24} tone={watch.online ? 'primary' : 'neutral'} decorative />}
          accessibilityLabel={t('children.selectA11y', { name: watch.childName })}
        />
      ))}
      {onAdd ? <Chip label={t('children.add')} icon="add" onPress={onAdd} accessibilityLabel={t('children.addA11y')} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.xs },
  track: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    gap: 4,
    padding: 3,
    borderRadius: 24,
    backgroundColor: withAlpha(healthColors.shadow, 0.06),
  },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40, paddingLeft: 5, paddingRight: 14, borderRadius: 20 },
  pillActive: {
    backgroundColor: healthColors.surface,
    shadowColor: healthColors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  initial: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  initialText: { fontFamily: fontFamily.extraBold, fontSize: 13 },
  name: { fontFamily: fontFamily.bold, fontSize: 14 },
});
