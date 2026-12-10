import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { spacing, usePlatformTokens } from '@/shared/theme';

import { EmptyState } from './EmptyState';
import { IconButton } from './IconButton';

export interface ComingSoonProps {
  /** Screen name shown as the title (already translated). */
  title?: string;
  /** Back button; omit on a tab. */
  onBack?: () => void;
}

/** Placeholder for screens of later steps: "Coming soon". */
export function ComingSoon({ title, onBack }: ComingSoonProps) {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: tokens.background }]} edges={['top']}>
      {onBack ? (
        <View style={styles.bar}>
          <IconButton icon={tokens.header.backIcon} accessibilityLabel={t('common.back')} onPress={onBack} />
        </View>
      ) : null}
      <View style={styles.body}>
        <EmptyState
          title={title ?? t('comingSoon.title')}
          message={title ? `${t('comingSoon.title')}. ${t('comingSoon.message')}` : t('comingSoon.message')}
          icon="construct-outline"
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: { paddingHorizontal: spacing.sm, paddingTop: spacing.xs },
  body: { flex: 1, justifyContent: 'center' },
});
