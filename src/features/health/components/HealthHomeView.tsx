import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ChildSwitcher, useSelectWatch, useSelectedWatch, type Watch } from '@/features/watches';
import { colors, radius, spacing } from '@/shared/theme';
import { AppText, Button, Card, EmptyState, ErrorState, Icon, IconButton, ListRow, LoadingState, TabScreen } from '@/shared/ui';

import { useHealthAlertSettings, useHealthConsent } from '../hooks';
import { HEALTH_ALERT_KINDS } from '../schemas';

export interface HealthHomeViewProps {
  unreadAlerts: number;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onAddWatch: () => void;
  /** No consent yet: opens the health consent screen. */
  onEnableTracking: () => void;
  onOpenAlerts: () => void;
}

/**
 * Health tab (home after sign-in). Without the parent's consent it only invites to turn
 * tracking on and shows no data.
 */
export function HealthHomeView(props: HealthHomeViewProps) {
  const { t } = useTranslation();
  const selected = useSelectedWatch();
  const selectWatch = useSelectWatch();
  const watch = selected.watch;
  const consent = useHealthConsent(watch?.id);

  const refresh = () => {
    void selected.refetch();
    void consent.refetch();
  };

  let body;
  if (selected.isPending || (watch && consent.isPending)) body = <LoadingState />;
  else if (selected.isError || consent.isError) body = <ErrorState onRetry={refresh} />;
  else if (!watch) {
    body = (
      <EmptyState
        title={t('map.noWatchTitle')}
        message={t('map.noWatchMessage')}
        icon="watch-outline"
        action={{ label: t('myWatches.add'), onPress: props.onAddWatch }}
      />
    );
  } else if (!consent.data?.granted) {
    body = <ConsentInvite watch={watch} onEnable={props.onEnableTracking} />;
  } else {
    body = <TrackingSummary watch={watch} onOpenAlerts={props.onOpenAlerts} />;
  }

  return (
    <TabScreen
      title={t('health.title')}
      onRefresh={refresh}
      actions={
        <>
          <View>
            <IconButton
              icon="notifications-outline"
              accessibilityLabel={
                props.unreadAlerts > 0 ? t('mapTab.notificationsUnread', { count: props.unreadAlerts }) : t('mapTab.notifications')
              }
              onPress={props.onOpenNotifications}
            />
            {props.unreadAlerts > 0 ? <View style={styles.dot} pointerEvents="none" /> : null}
          </View>
          <IconButton icon="settings-outline" accessibilityLabel={t('mapTab.settings')} onPress={props.onOpenSettings} />
        </>
      }
    >
      {selected.watches.length > 1 ? (
        <ChildSwitcher watches={selected.watches} selectedId={watch?.id} onSelect={selectWatch} onAdd={props.onAddWatch} />
      ) : null}
      {body}
      <AppText variant="small" color="textSecondary" align="center">
        {t('health.medicalNote')}
      </AppText>
    </TabScreen>
  );
}

function ConsentInvite({ watch, onEnable }: { watch: Watch; onEnable: () => void }) {
  const { t } = useTranslation();
  return (
    <Card style={styles.invite}>
      <View style={styles.inviteIcon}>
        <Icon name="heart-outline" size={32} color="primary" />
      </View>
      <AppText variant="headline" color="text" align="center" accessibilityRole="header">
        {t('health.invite.title', { name: watch.childName })}
      </AppText>
      <AppText variant="body" color="textSecondary" align="center">
        {t('health.invite.message')}
      </AppText>
      <Button label={t('health.invite.action')} onPress={onEnable} />
    </Card>
  );
}

/** Tracking on: what the child's watch measures, and the health alerts state. */
function TrackingSummary({ watch, onOpenAlerts }: { watch: Watch; onOpenAlerts: () => void }) {
  const { t } = useTranslation();
  const alerts = useHealthAlertSettings(watch.id);
  const enabledCount = alerts.data ? HEALTH_ALERT_KINDS.filter((kind) => alerts.data.rules[kind].enabled).length : 0;
  const metrics = watch.capabilities.healthMetrics.map((metric) => t(`health.metrics.${metric}`)).join(', ');

  return (
    <Card padding="none">
      <ListRow
        title={t('health.trackingOn', { name: watch.childName })}
        subtitle={t('health.measuredBy', { metrics })}
        leading={<Icon name="checkmark-circle-outline" color="safe" />}
        showChevron={false}
        divider
      />
      <ListRow
        title={t('health.alertsRow')}
        subtitle={
          alerts.isPending
            ? undefined
            : enabledCount === 0
              ? t('health.alertsOff')
              : t('health.alertsOn', { count: enabledCount })
        }
        leading={<Icon name="notifications-outline" color="primary" />}
        onPress={onOpenAlerts}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.sos,
  },
  invite: { alignItems: 'stretch', gap: spacing.md },
  inviteIcon: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
});
