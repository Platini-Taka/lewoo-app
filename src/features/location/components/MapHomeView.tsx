import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGeofences } from '@/features/geofences';
import { ChildSwitcher, useSelectWatch, useSelectedWatch, useWatchCommand, type Watch } from '@/features/watches';
import { useTimeText } from '@/shared/i18n';
import { formatTimeOfDay } from '@/shared/lib/dates';
import { isInsideCircle } from '@/shared/lib/distances';
import { formatPercent } from '@/shared/lib/formatting';
import { AppMap, DEFAULT_MAP_CENTER, ZONE_CIRCLE_TONES, type MapCircle } from '@/shared/map';
import { colors, radius, shadows, spacing, usePlatformTokens } from '@/shared/theme';
import {
  AppText,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Icon,
  IconButton,
  StatusBanner,
  type IconName,
} from '@/shared/ui';

import { useLastPosition, useTrip } from '../hooks';
import { activeClassPeriodEnd } from '../rules';
import type { Position } from '../types';

export interface MapHomeViewProps {
  unreadAlerts: number;
  onOpenNotifications: () => void;
  /** Under the child switcher (Position tab: Map / Trips / Zones switch). */
  header?: ReactNode;
  onAddWatch: () => void;
  onCall: (watchId: string) => void;
  onMessage: () => void;
  onHistory: (watchId: string) => void;
}

const MAP_ZOOM = 15;

/** Home: the child on the map, safe zones, and a panel with status and quick actions. */
export function MapHomeView(props: MapHomeViewProps) {
  const { height: windowHeight } = useWindowDimensions();
  const { t } = useTranslation();
  const tokens = usePlatformTokens();
  const selected = useSelectedWatch();
  const selectWatch = useSelectWatch();
  const watch = selected.watch;
  const position = useLastPosition(watch?.id);
  const zones = useGeofences(watch?.id);
  const locate = useWatchCommand();

  const center = position.data ? { latitude: position.data.lat, longitude: position.data.lng } : DEFAULT_MAP_CENTER;
  const circles: MapCircle[] = [
    ...(zones.data ?? []).map((zone, index) => ({
      id: zone.id,
      center: { latitude: zone.center.lat, longitude: zone.center.lng },
      radiusMeters: zone.radiusM,
      tone: ZONE_CIRCLE_TONES[index % ZONE_CIRCLE_TONES.length],
      label: zone.name,
      accessibilityLabel: t('map.zone', { name: zone.name, radius: zone.radiusM }),
    })),
    ...(position.data
      ? [{ id: 'accuracy', center, radiusMeters: position.data.accuracyM, tone: 'accuracy' as const }]
      : []),
  ];

  const refresh = () => {
    if (watch?.online) locate.mutate({ watchId: watch.id, command: 'locate_now' });
    void position.refetch();
  };

  let panel;
  if (selected.isPending || (watch && position.isPending)) panel = <PanelSkeleton />;
  else if (selected.isError || position.isError) {
    panel = (
      <ErrorState
        onRetry={() => {
          void selected.refetch();
          void position.refetch();
        }}
      />
    );
  } else if (!watch) {
    panel = (
      <EmptyState
        title={t('map.noWatchTitle')}
        message={t('map.noWatchMessage')}
        icon="watch-outline"
        action={{ label: t('myWatches.add'), onPress: props.onAddWatch }}
      />
    );
  } else if (!position.data) {
    panel = <EmptyState title={t('mapTab.noPosition', { name: watch.childName })} icon="locate-outline" />;
  } else {
    panel = <StatusPanel watch={watch} position={position.data} zones={zones.data ?? []} {...props} />;
  }

  return (
    <View style={styles.screen}>
      <AppMap
        style={StyleSheet.absoluteFill}
        center={center}
        zoom={MAP_ZOOM}
        circles={circles}
        markers={
          watch && position.data
            ? [
                {
                  id: watch.id,
                  coordinate: center,
                  initial: watch.initial,
                  tone: watch.online ? 'primary' : 'offline',
                  accessibilityLabel: t('map.marker', { name: watch.childName }),
                },
              ]
            : []
        }
        accessibilityLabel={watch ? t('mapTab.mapA11y', { name: watch.childName }) : t('map.label')}
      />

      <SafeAreaView edges={['top']} style={styles.top} pointerEvents="box-none">
        <View style={[styles.topBar, shadows.sm]}>
          <View style={styles.titleIcon}>
            <Icon name="location" size={20} color="onPrimary" />
          </View>
          <AppText variant="headline" color="text" accessibilityRole="header" style={styles.flex}>
            {t('positionTab.title')}
          </AppText>
          <View>
            <IconButton icon="notifications-outline" accessibilityLabel={props.unreadAlerts > 0 ? t('mapTab.notificationsUnread', { count: props.unreadAlerts }) : t('mapTab.notifications')} onPress={props.onOpenNotifications} />
            {props.unreadAlerts > 0 ? <View style={styles.dot} pointerEvents="none" /> : null}
          </View>
        </View>
        {selected.watches.length > 0 ? (
          <ChildSwitcher watches={selected.watches} selectedId={watch?.id} onSelect={selectWatch} onAdd={props.onAddWatch} />
        ) : null}
        {props.header ? <View style={[styles.switchFrame, shadows.sm]}>{props.header}</View> : null}
      </SafeAreaView>

      <View style={styles.bottom} pointerEvents="box-none">
        {watch ? (
          tokens.showLocateFab ? (
            <View style={styles.fabRow} pointerEvents="box-none">
              <Button
                label={t('mapTab.locate')}
                icon="locate"
                fullWidth={false}
                onPress={refresh}
                loading={locate.isPending || position.isRefetching}
                style={shadows.md}
              />
            </View>
          ) : (
            <View style={styles.refreshRow} pointerEvents="box-none">
              <IconButton icon="refresh" variant="surface" accessibilityLabel={t('mapTab.refresh')} onPress={refresh} />
            </View>
          )
        ) : null}
        <View style={[styles.sheet, shadows.md, { borderTopLeftRadius: tokens.sheetRadius, borderTopRightRadius: tokens.sheetRadius }]}>
          <View style={styles.handle} />
          {/* Large system text: the panel scrolls instead of covering the whole map. */}
          <ScrollView style={{ maxHeight: windowHeight * 0.55 }} bounces={false}>
            {panel}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

function StatusPanel({
  watch,
  position,
  zones,
  onCall,
  onMessage,
  onHistory,
}: MapHomeViewProps & { watch: Watch; position: Position; zones: NonNullable<ReturnType<typeof useGeofences>['data']> }) {
  const { t, i18n } = useTranslation();
  const { clock, ago } = useTimeText();
  const trip = useTrip(watch.id);
  const language = i18n.language;
  const zone = zones.find((item) => item.enabled && isInsideCircle(position, item.center, item.radiusM));
  const lastTripPosition = trip.data?.positions[trip.data.positions.length - 1];
  const arrivedAt =
    zone && lastTripPosition && isInsideCircle(lastTripPosition, zone.center, zone.radiusM) ? lastTripPosition.recordedAt : null;
  const approximate = position.source === 'lbs';
  const classEnd = watch.online ? activeClassPeriodEnd(watch.settings) : null;

  const title = zone ? t('mapTab.inZone', { name: watch.childName, zone: zone.name }) : t('mapTab.outside', { name: watch.childName });
  const place = arrivedAt
    ? t('mapTab.placeSince', { place: position.placeLabel, time: clock(arrivedAt) })
    : position.placeLabel;

  return (
    <View style={styles.panel}>
      {!watch.online ? (
        <View style={styles.offline} accessible>
          <Icon name="cloud-offline-outline" size={18} color="textSecondary" />
          <AppText variant="caption" color="textStrong" style={styles.flex}>
            {t('mapTab.offlineBanner', { time: clock(watch.lastSeenAt) })}
          </AppText>
        </View>
      ) : null}
      <View style={styles.titleRow}>
        <View style={styles.flex}>
          <AppText variant="subtitle" color="text" accessibilityRole="header">
            {title}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {place}
          </AppText>
        </View>
        {watch.online ? (
          zone ? (
            <Badge label={t('mapTab.safe')} tone="safe" icon="shield-checkmark-outline" />
          ) : (
            <Badge label={t('mapTab.outsideBadge')} tone="warning" />
          )
        ) : (
          <Badge label={t('mapTab.lastKnown')} tone="neutral" />
        )}
      </View>
      <View style={styles.chips}>
        {approximate ? (
          <Pill icon="radio-outline" color="warning" label={t('history.approximate', { accuracy: position.accuracyM })} />
        ) : (
          <Pill icon="navigate-outline" label={t('history.precise', { source: t(`sources.${position.source}`), accuracy: position.accuracyM })} />
        )}
        <Pill icon="time-outline" label={ago(position.recordedAt)} />
        <Pill
          icon={watch.battery <= 20 ? 'battery-dead-outline' : 'battery-half-outline'}
          color={watch.battery <= 20 ? 'warning' : undefined}
          label={t('myWatches.battery', { value: formatPercent(watch.battery, language) })}
        />
      </View>
      {classEnd ? (
        <StatusBanner tone="info" message={t('mapTab.classMode', { time: formatTimeOfDay(classEnd, language) })} />
      ) : null}
      <View style={styles.actions}>
        <Button label={t('mapTab.call')} icon="call-outline" variant="secondary" size="compact" fullWidth={false} style={styles.flex} onPress={() => onCall(watch.id)} disabled={!watch.online} />
        <Button label={t('mapTab.message')} icon="chatbubble-outline" variant="secondary" size="compact" fullWidth={false} style={styles.flex} onPress={onMessage} />
        <Button label={t('mapTab.trips')} icon="time-outline" variant="secondary" size="compact" fullWidth={false} style={styles.flex} onPress={() => onHistory(watch.id)} />
      </View>
    </View>
  );
}

function Pill({ icon, label, color }: { icon: IconName; label: string; color?: 'warning' }) {
  return (
    <View style={[styles.pill, color === 'warning' ? styles.pillWarning : null]}>
      <Icon name={icon} size={14} color={color ?? 'textSecondary'} />
      <AppText variant="small" color={color ?? 'textStrong'}>
        {label}
      </AppText>
    </View>
  );
}

/** Loading: grey blocks where the status will appear. */
function PanelSkeleton() {
  const { t } = useTranslation();
  return (
    <View style={styles.panel} accessible accessibilityLabel={t('common.loading')} accessibilityState={{ busy: true }}>
      <View style={[styles.bone, { width: '60%', height: 22 }]} />
      <View style={[styles.bone, { width: '40%', height: 14 }]} />
      <View style={styles.chips}>
        <View style={[styles.bone, { width: 110, height: 28 }]} />
        <View style={[styles.bone, { width: 80, height: 28 }]} />
        <View style={[styles.bone, { width: 90, height: 28 }]} />
      </View>
      <View style={[styles.bone, { width: '100%', height: 44 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mapGround },
  flex: { flex: 1 },
  top: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingLeft: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  titleIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
    backgroundColor: colors.primary,
  },
  switchFrame: { borderRadius: radius.md, backgroundColor: colors.surface },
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
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, gap: spacing.md },
  fabRow: { alignItems: 'flex-end', paddingHorizontal: spacing.lg },
  refreshRow: { alignItems: 'flex-end', paddingHorizontal: spacing.lg },
  sheet: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, backgroundColor: colors.surface },
  handle: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, marginVertical: spacing.sm, backgroundColor: colors.handle },
  panel: { gap: spacing.md },
  offline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  pillWarning: { backgroundColor: colors.warningBackground },
  actions: { flexDirection: 'row', gap: spacing.sm },
  bone: { borderRadius: radius.sm, backgroundColor: colors.surfaceSunken },
});
