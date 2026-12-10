import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing, usePlatformTokens } from '@/shared/theme';

import { AppText } from './AppText';

export interface TabScreenProps {
  title: string;
  /** Icon buttons at the right of the title (notifications, settings…). */
  actions?: ReactNode;
  /** Pull to refresh. */
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Fixed under the content (message composer). */
  footer?: ReactNode;
  /** false: the children manage their own scrolling (chat list). */
  scroll?: boolean;
  children: ReactNode;
}

/**
 * Tab page. iOS: large title in the content, simple background.
 * Android: Material app bar (title on a tinted bar).
 */
export function TabScreen({ title, actions, onRefresh, refreshing = false, footer, scroll = true, children }: TabScreenProps) {
  const tokens = usePlatformTokens();
  const large = tokens.header.largeTitle;

  const header = (
    <View
      style={[
        styles.header,
        large ? styles.headerLarge : { backgroundColor: tokens.header.background, paddingVertical: spacing.md },
      ]}
    >
      <AppText variant={tokens.header.titleVariant} color="text" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: tokens.background }]}
      edges={['top']}
    >
      {large && scroll ? null : header}
      {scroll ? (
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            onRefresh ? (
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
            ) : undefined
          }
        >
          {large ? header : null}
          {children}
        </ScrollView>
      ) : (
        <View style={styles.fill}>{children}</View>
      )}
      {footer}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  fill: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg },
  headerLarge: { paddingHorizontal: 0, paddingTop: spacing.sm },
  title: { flex: 1 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
});
