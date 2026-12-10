import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet } from 'react-native';

import { spacing } from '@/shared/theme';
import { Avatar, Chip } from '@/shared/ui';

import type { Watch } from '../types';

export interface ChildSwitcherProps {
  watches: readonly Watch[];
  selectedId: string | undefined;
  onSelect: (watchId: string) => void;
  /** "+": add a watch. */
  onAdd?: () => void;
}

/** One chip per child; the selected child drives every tab. */
export function ChildSwitcher({ watches, selectedId, onSelect, onAdd }: ChildSwitcherProps) {
  const { t } = useTranslation();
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
});
