import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useMembers } from '@/features/access';
import { useSession } from '@/features/auth';
import { useWatches } from '@/features/watches';
import { useListText, useTimeText } from '@/shared/i18n';
import { AppMap } from '@/shared/map';
import { colors, fontFamily, radius, spacing, usePlatformTokens } from '@/shared/theme';
import { AppText, Button, Card, EmptyState, ErrorState, Icon, LoadingState } from '@/shared/ui';

import { useAlert, useHandleAlert } from '../hooks';
import type { SosAlert } from '../types';

import { SosTimeline } from './SosTimeline';

export interface SosAlertViewProps {
  alertId: string;
  onClose: () => void;
  onCallChild: (watchId: string) => void;
  onShowOnMap: (watchId: string) => void;
}

/** Full-screen SOS: who, where, what the watch is doing, and "I'm on it" for the family. */
export function SosAlertView({ alertId, onClose, ...actions }: SosAlertViewProps) {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const { alert, isPending, isError, refetch } = useAlert(alertId);

  if (alert?.type === 'sos') return <SosContent alert={alert} onClose={onClose} {...actions} />;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: tokens.background }]} edges={['top', 'bottom']}>
      <CloseButton onPress={onClose} tone="dark" />
      {isPending ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <EmptyState title={t('sos.notFound')} icon="checkmark-circle-outline" />
      )}
    </SafeAreaView>
  );
}

function CloseButton({ onPress, tone }: { onPress: () => void; tone: 'light' | 'dark' }) {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const label = t(`common.${tokens.modalClose.label}`);
  const color = tone === 'light' ? 'onSos' : 'primary';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={[styles.close, { minHeight: tokens.minTouchTarget, minWidth: tokens.minTouchTarget }]}
    >
      <Icon name={tokens.modalClose.icon} size={24} color={color} />
      {tokens.isIos ? (
        <AppText variant="bodyStrong" color={color}>
          {label}
        </AppText>
      ) : null}
    </Pressable>
  );
}

function SosContent({
  alert,
  onClose,
  onCallChild,
  onShowOnMap,
}: Omit<SosAlertViewProps, 'alertId'> & { alert: SosAlert }) {
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const insets = useSafeAreaInsets();
  const { clock, ago } = useTimeText();
  const listText = useListText();
  const { data: watches } = useWatches();
  const { data: members } = useMembers();
  const { data: session } = useSession();
  const handle = useHandleAlert();

  const childName = watches?.find((watch) => watch.id === alert.watchId)?.childName ?? t('sos.yourChild');
  const { position, currentCall, notifiedMemberIds, timeline } = alert.details;
  const memberName = (memberId: string) =>
    memberId === session?.userId
      ? t('sos.you')
      : (members?.find((member) => member.id === memberId)?.name ?? t('sos.anotherAdult'));
  const others = notifiedMemberIds.filter((id) => id !== session?.userId).map(memberName);
  const smsSent = timeline.some((event) => event.kind === 'sms_fallback');
  const handled = alert.handledBy != null;
  const coordinate = { latitude: position.lat, longitude: position.lng };

  return (
    <View style={[styles.screen, { backgroundColor: tokens.background }]}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: insets.top + spacing.xs }]}>
        <View style={styles.headerTop}>
          <CloseButton onPress={onClose} tone="light" />
          <View style={styles.pill} accessible accessibilityRole="text">
            <AppText variant="label" color="sos" style={styles.pillText}>
              {!alert.handledBy
                ? t('sos.active')
                : alert.handledBy === session?.userId
                  ? t('sos.handledByYou')
                  : t('sos.handledBy', { name: memberName(alert.handledBy) })}
            </AppText>
          </View>
        </View>
        <View style={styles.titleRow}>
          <View style={styles.sosMark}>
            <AppText variant="label" color="sos" style={styles.sosMarkText}>
              SOS
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText variant="title" color="onSos" accessibilityRole="header">
              {t('sos.title', { name: childName })}
            </AppText>
            <AppText variant="caption" color="onSosMuted">
              {t('sos.pressedAt', { time: clock(alert.createdAt), ago: ago(alert.createdAt) })}
            </AppText>
          </View>
        </View>
        {currentCall && !handled ? (
          <View style={styles.callBanner} accessibilityLiveRegion="polite">
            <Icon name="call-outline" size={18} color="onSos" />
            <AppText variant="bodyStrong" color="onSos" style={styles.flex}>
              {t('sos.calling', { name: currentCall.contactName, order: currentCall.sosOrder, count: currentCall.sosCount })}
            </AppText>
          </View>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
        <Card padding="none" style={styles.mapCard}>
          <AppMap
            center={coordinate}
            zoom={16}
            style={styles.map}
            markers={[
              {
                id: 'child',
                coordinate,
                initial: childName.charAt(0),
                tone: 'sos',
                accessibilityLabel: t('map.marker', { name: childName }),
              },
            ]}
            circles={[{ id: 'accuracy', center: coordinate, radiusMeters: position.accuracyM, tone: 'accuracy' }]}
          />
          <AppText variant="caption" color="textStrong" style={styles.mapLabel}>
            {t('sos.positionLabel', {
              source: t(`sources.${position.source}`),
              accuracy: Math.round(position.accuracyM),
              place: position.placeLabel,
            })}
          </AppText>
        </Card>

        <Button
          label={t('sos.callChild', { name: childName })}
          icon="call"
          variant="sos"
          onPress={() => onCallChild(alert.watchId)}
        />
        <View style={styles.actions}>
          <Button
            label={t('sos.showOnMap')}
            variant="outline"
            style={styles.flex}
            onPress={() => onShowOnMap(alert.watchId)}
          />
          <Button
            label={handled ? t('sos.handled') : t('sos.handle')}
            icon={handled ? 'checkmark' : undefined}
            style={styles.flex}
            disabled={handled}
            loading={handle.isPending}
            accessibilityHint={handled ? undefined : t('sos.handleHint')}
            onPress={() => handle.mutate(alert.id)}
          />
        </View>
        {handle.isError ? (
          <AppText variant="caption" color="warning" accessibilityRole="alert">
            {t('errors.network')}
          </AppText>
        ) : null}

        {others.length > 0 || smsSent ? (
          <AppText variant="caption" color="textSecondary">
            {others.length > 0 ? t('sos.othersNotified', { names: listText(others), count: others.length }) : ''}
            {others.length > 0 && smsSent ? ' ' : ''}
            {smsSent ? t('sos.smsSent') : ''}
          </AppText>
        ) : null}

        <SosTimeline events={timeline} memberName={memberName} currentMemberId={session?.userId} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  header: {
    backgroundColor: colors.sos,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', paddingHorizontal: spacing.xs },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.onSos,
  },
  pillText: { fontFamily: fontFamily.bold },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  sosMark: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.onSos,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosMarkText: { fontFamily: fontFamily.extraBold },
  callBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.sosDark,
  },
  content: { gap: spacing.md, padding: spacing.lg },
  mapCard: { overflow: 'hidden' },
  map: { height: 180 },
  mapLabel: { padding: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.sm },
});
