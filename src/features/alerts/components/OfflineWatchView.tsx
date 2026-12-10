import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useGeofences } from '@/features/geofences';
import { useLastPosition } from '@/features/location';
import { useReachOfflineWatch, useWatches, type ReachMethod } from '@/features/watches';
import { useTimeText } from '@/shared/i18n';
import { isInsideCircle } from '@/shared/lib/distances';
import { formatPercent } from '@/shared/lib/formatting';
import { colors, spacing, type ColorName } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  FormScreen,
  Icon,
  LoadingState,
  ScreenHeading,
  StatusBanner,
  TextLink,
  type IconName,
} from '@/shared/ui';

import { offlineCauses, type OfflineCause } from '../rules';

export interface OfflineWatchViewProps {
  watchId: string | undefined;
  onBack: () => void;
  onShowOnMap: (watchId: string) => void;
  onContactSupport: () => void;
}

const CAUSE_ICON: Record<OfflineCause['kind'], IconName> = {
  battery: 'battery-dead-outline',
  data: 'cellular-outline',
  night_mode: 'moon-outline',
};

const LIKELIHOOD_COLOR: Record<OfflineCause['likelihood'], { icon: ColorName; background: string }> = {
  high: { icon: 'warning', background: colors.warningBackground },
  possible: { icon: 'primaryDark', background: colors.primaryLight },
  ruled_out: { icon: 'textSecondary', background: colors.surfaceMuted },
};

/** Watch silent: last contact, last known place, ranked causes, and ways to wake it up. */
export function OfflineWatchView({ watchId, onBack, onShowOnMap, onContactSupport }: OfflineWatchViewProps) {
  const { t, i18n } = useTranslation();
  const { dayAndClock, clock } = useTimeText();
  const watches = useWatches();
  // Without an id, the first offline watch.
  const watch = watchId
    ? watches.data?.find((item) => item.id === watchId)
    : watches.data?.find((item) => !item.online);
  const position = useLastPosition(watch?.id);
  const geofences = useGeofences(watch?.id);
  const reach = useReachOfflineWatch();
  const [confirm, setConfirm] = useState<ReachMethod | null>(null);

  const body = () => {
    if (watches.isPending) return <LoadingState />;
    if (watches.isError) return <ErrorState onRetry={() => void watches.refetch()} />;
    if (!watch) return <EmptyState title={t('offline.noWatch')} icon="watch-outline" />;
    if (watch.online) {
      return (
        <EmptyState
          title={t('offline.backOnline', { name: watch.childName })}
          icon="checkmark-circle-outline"
          action={{ label: t('offline.showOnMap'), onPress: () => onShowOnMap(watch.id) }}
        />
      );
    }

    const causeText = (cause: OfflineCause): string => {
      const battery = formatPercent(watch.battery, i18n.language);
      switch (cause.kind) {
        case 'battery':
          return cause.likelihood === 'high'
            ? t('offline.causes.battery.high', { battery })
            : t('offline.causes.battery.possible', { battery });
        case 'data':
          return t('offline.causes.data.possible');
        case 'night_mode':
          return cause.likelihood === 'high'
            ? t('offline.causes.night_mode.high', watch.settings.nightMode)
            : t('offline.causes.night_mode.ruled_out');
      }
    };

    const last = position.data;
    const zone = last
      ? geofences.data?.find((item) =>
          isInsideCircle({ lat: last.lat, lng: last.lng }, { lat: item.center.lat, lng: item.center.lng }, item.radiusM),
        )
      : undefined;

    return (
      <>
        <Card style={styles.card}>
          <View style={styles.titleRow}>
            <View style={[styles.icon, { backgroundColor: colors.surfaceMuted }]}>
              <Icon name="cloud-offline-outline" color="textStrong" />
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{t('offline.notResponding', { name: watch.childName })}</AppText>
              <AppText variant="caption" color="textSecondary">
                {t('offline.lastContact', { time: dayAndClock(watch.lastSeenAt) })}
              </AppText>
            </View>
          </View>
          {position.isPending ? (
            <AppText variant="caption" color="textSecondary">
              {t('common.loading')}
            </AppText>
          ) : last ? (
            <>
              <AppText variant="caption" color="textStrong">
                {zone
                  ? t('offline.lastPlaceInZone', {
                      zone: zone.name,
                      place: last.placeLabel,
                      source: t(`sources.${last.source}`),
                      accuracy: Math.round(last.accuracyM),
                    })
                  : t('offline.lastPlace', {
                      place: last.placeLabel,
                      source: t(`sources.${last.source}`),
                      accuracy: Math.round(last.accuracyM),
                    })}
              </AppText>
              <TextLink label={t('offline.showOnMap')} variant="caption" onPress={() => onShowOnMap(watch.id)} />
            </>
          ) : (
            <AppText variant="caption" color="textSecondary">
              {t('offline.noPosition')}
            </AppText>
          )}
        </Card>

        <AppText variant="overline" color="textSecondary" accessibilityRole="header">
          {t('offline.causesTitle')}
        </AppText>
        <Card padding="none" style={styles.list}>
          {offlineCauses({
            battery: watch.battery,
            lastSeenAt: watch.lastSeenAt,
            nightMode: watch.settings.nightMode,
          }).map((cause, index, all) => {
            const look = LIKELIHOOD_COLOR[cause.likelihood];
            return (
              <View key={cause.kind} style={[styles.cause, index < all.length - 1 ? styles.divider : null]} accessible>
                <View style={[styles.icon, { backgroundColor: look.background }]}>
                  <Icon name={CAUSE_ICON[cause.kind]} color={look.icon} />
                </View>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{t(`offline.causes.${cause.kind}.title`)}</AppText>
                  <AppText variant="caption" color="textSecondary">
                    {causeText(cause)}
                  </AppText>
                </View>
              </View>
            );
          })}
        </Card>

        {reach.isSuccess ? (
          <StatusBanner
            tone="info"
            message={t(`offline.sent.${reach.variables.method}`, { time: clock(reach.data.sentAt) })}
          />
        ) : null}
        {reach.isError ? (
          <AppText variant="caption" color="warning" accessibilityRole="alert">
            {t('errors.network')}
          </AppText>
        ) : null}
        <Button
          label={t('offline.wakeSms')}
          icon="chatbox-ellipses-outline"
          variant="outline"
          onPress={() => setConfirm('wake_sms')}
        />
        <Button label={t('offline.callWatch')} icon="call-outline" variant="outline" onPress={() => setConfirm('voice_call')} />
        <TextLink label={t('offline.support')} onPress={onContactSupport} style={styles.center} />

        <ConfirmDialog
          visible={confirm != null}
          title={confirm ? t(`offline.confirm.${confirm}.title`) : ''}
          message={
            confirm
              ? t(`offline.confirm.${confirm}.message`, {
                  phone: watch.simPhoneMasked ?? t('offline.watchSim'),
                })
              : ''
          }
          confirmLabel={confirm ? t(`offline.confirm.${confirm}.confirm`) : ''}
          cancelLabel={t('common.cancel')}
          loading={reach.isPending}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            if (!confirm) return;
            reach.mutate({ watchId: watch.id, method: confirm }, { onSettled: () => setConfirm(null) });
          }}
        />
      </>
    );
  };

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={t('offline.title')} />
      {body()}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  list: { paddingHorizontal: spacing.lg },
  cause: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, paddingVertical: spacing.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth * 2, borderBottomColor: colors.divider },
  center: { alignSelf: 'center' },
});
