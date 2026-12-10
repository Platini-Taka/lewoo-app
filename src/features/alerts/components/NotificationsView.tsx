import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, SectionList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useMembers } from '@/features/access';
import { useSession } from '@/features/auth';
import { useWatches } from '@/features/watches';
import { colors, radius, spacing, usePlatformTokens } from '@/shared/theme';
import {
  AppText,
  BackButton,
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  ScreenHeading,
  TextLink,
} from '@/shared/ui';

import { useAlerts, useMarkAlertRead, useMarkAllAlertsRead } from '../hooks';
import { groupByDay, matchesFilter, NOTIFICATION_FILTERS, type NotificationFilter } from '../rules';
import type { Alert } from '../types';

import { AlertRow } from './AlertRow';

export interface NotificationsViewProps {
  onBack: () => void;
  /** Opens the screen linked to the alert (SOS, offline watch, messages…). */
  onOpen: (alert: Alert) => void;
}

export function NotificationsView({ onBack, onOpen }: NotificationsViewProps) {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const [filter, setFilter] = useState<NotificationFilter>('all');
  const alerts = useAlerts();
  const { data: watches } = useWatches();
  const { data: members } = useMembers();
  const { data: session } = useSession();
  const markRead = useMarkAlertRead();
  const markAllRead = useMarkAllAlertsRead();

  const childName = (watchId: string) =>
    watches?.find((watch) => watch.id === watchId)?.childName ?? t('sos.yourChild');
  const handledByName = (alert: Alert) => {
    if (alert.type !== 'sos' || !alert.handledBy) return undefined;
    if (alert.handledBy === session?.userId) return t('sos.you').toLowerCase();
    return members?.find((member) => member.id === alert.handledBy)?.name;
  };
  const open = (alert: Alert) => {
    if (!alert.read) markRead.mutate(alert.id);
    onOpen(alert);
  };

  const visible = (alerts.data ?? []).filter((alert) => matchesFilter(alert, filter));
  const hasUnread = (alerts.data ?? []).some((alert) => !alert.read);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: tokens.background }]} edges={['top']}>
      <View style={styles.bar}>
        <BackButton onPress={onBack} />
        {hasUnread ? (
          <TextLink label={t('notifications.markAllRead')} onPress={() => markAllRead.mutate(undefined)} />
        ) : null}
      </View>
      <View style={styles.heading}>
        <ScreenHeading title={t('notifications.title')} />
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
          accessibilityRole="tablist"
        >
          {NOTIFICATION_FILTERS.map((name) => (
            <Chip
              key={name}
              label={t(`notifications.filters.${name}`)}
              selected={filter === name}
              onPress={() => setFilter(name)}
            />
          ))}
        </ScrollView>
      </View>
      {alerts.isPending ? (
        <LoadingState />
      ) : alerts.isError ? (
        <ErrorState onRetry={() => void alerts.refetch()} />
      ) : visible.length === 0 ? (
        <EmptyState
          title={t('notifications.emptyTitle')}
          message={t('notifications.emptyMessage')}
          icon="notifications-off-outline"
        />
      ) : (
        // Virtualised: only the visible notifications are rendered. Each day reads as one card.
        <SectionList
          contentContainerStyle={styles.content}
          sections={groupByDay(visible).map((group) => ({ key: group.day, data: group.alerts }))}
          keyExtractor={(alert) => alert.id}
          stickySectionHeadersEnabled={false}
          renderSectionHeader={({ section }) => (
            <AppText variant="overline" color="textSecondary" accessibilityRole="header" style={styles.sectionTitle}>
              {t(`notifications.days.${section.key}`)}
            </AppText>
          )}
          renderSectionFooter={() => <View style={styles.sectionGap} />}
          renderItem={({ item: alert, index, section }) => {
            const last = index === section.data.length - 1;
            return (
              <View style={[styles.card, index === 0 ? styles.cardTop : null, last ? styles.cardBottom : null]}>
                <AlertRow
                  alert={alert}
                  childName={childName(alert.watchId)}
                  handledByName={handledByName(alert)}
                  onPress={() => open(alert)}
                  divider={!last}
                />
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  heading: { paddingHorizontal: spacing.xl, paddingBottom: spacing.sm },
  filters: { gap: spacing.sm, paddingHorizontal: spacing.xl, paddingVertical: spacing.sm },
  content: { padding: spacing.xl, paddingTop: spacing.sm },
  sectionTitle: { paddingHorizontal: spacing.xs, paddingBottom: spacing.sm },
  sectionGap: { height: spacing.lg },
  // Rows of one day drawn as a single card (same look as <Card padding="none">).
  card: { paddingHorizontal: spacing.lg, backgroundColor: colors.surface },
  cardTop: { borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card },
  cardBottom: { borderBottomLeftRadius: radius.card, borderBottomRightRadius: radius.card },
});
