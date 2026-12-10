import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { ChildSwitcher, useSelectWatch, useSelectedWatch, type Watch } from '@/features/watches';
import { useErrorText } from '@/shared/i18n';
import { formatTimeOfDay, weekdayShort } from '@/shared/lib/dates';
import { AppMap, fitRegion, type CircleTone } from '@/shared/map';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FormError,
  Icon,
  LoadingState,
  TabScreen,
  Toggle,
} from '@/shared/ui';

import { useGeofences, useSetGeofenceEnabled } from '../hooks';
import type { Geofence } from '../types';

export interface ZonesViewProps {
  onNewGeofence: (watchId: string) => void;
  onAddWatch: () => void;
  /** Shown above the content (Position tab: Map / Trips / Zones switch). */
  header?: ReactNode;
}

const MAP_HEIGHT = 200;
const WEEKDAYS = [1, 2, 3, 4, 5];
/** Zone colours in creation order: home indigo, school green (mockups), then orange. */
const ZONE_TONES: readonly { tone: CircleTone; tint: string; ink: string }[] = [
  { tone: 'zone', tint: colors.primaryLight, ink: colors.primary },
  { tone: 'safe', tint: colors.safeBackground, ink: colors.safeText },
  { tone: 'warning', tint: colors.warningBackground, ink: colors.warning },
];

/** Position tab › Zones: the safe zones of the selected child. */
export function ZonesView({ onNewGeofence, onAddWatch, header }: ZonesViewProps) {
  const { t } = useTranslation();
  const selected = useSelectedWatch();
  const selectWatch = useSelectWatch();
  const watch = selected.watch;

  let body;
  if (selected.isPending) body = <LoadingState />;
  else if (selected.isError) body = <ErrorState onRetry={() => void selected.refetch()} />;
  else if (!watch) {
    body = (
      <EmptyState
        title={t('map.noWatchTitle')}
        message={t('map.noWatchMessage')}
        icon="shield-outline"
        action={{ label: t('myWatches.add'), onPress: onAddWatch }}
      />
    );
  } else {
    body = (
      <>
        {selected.watches.length > 1 ? (
          <ChildSwitcher watches={selected.watches} selectedId={watch.id} onSelect={selectWatch} />
        ) : null}
        <ZonesPanel watch={watch} onNewGeofence={() => onNewGeofence(watch.id)} />
      </>
    );
  }

  return (
    <TabScreen title={t('zonesTab.title')} onRefresh={() => void selected.refetch()}>
      {header}
      {body}
    </TabScreen>
  );
}

function ZonesPanel({ watch, onNewGeofence }: { watch: Watch; onNewGeofence: () => void }) {
  const { t, i18n } = useTranslation();
  const { serverError } = useErrorText();
  const zones = useGeofences(watch.id);
  const toggle = useSetGeofenceEnabled();

  if (zones.isPending) return <LoadingState />;
  if (zones.isError) return <ErrorState onRetry={() => void zones.refetch()} />;

  const list = zones.data;
  const language = i18n.language;
  const detail = (zone: Geofence) => {
    const when = zone.schedule
      ? t('zonesTab.schedule', {
          days:
            zone.schedule.days.length === 5 && WEEKDAYS.every((day) => zone.schedule?.days.includes(day))
              ? t('watchTab.weekdays')
              : zone.schedule.days.map((day) => weekdayShort(day, language)).join(', '),
          from: formatTimeOfDay(zone.schedule.from, language),
          to: formatTimeOfDay(zone.schedule.to, language),
        })
      : zone.alertOnEnter && zone.alertOnExit
        ? t('zonesTab.enterAndExit')
        : zone.alertOnEnter
          ? t('zonesTab.enterOnly')
          : t('zonesTab.exitOnly');
    return t('zonesTab.detail', { radius: zone.radiusM, when });
  };

  const points = list.map((zone) => ({ latitude: zone.center.lat, longitude: zone.center.lng }));
  const region = points.length > 0 ? fitRegion(points, 340, MAP_HEIGHT, 72) : null;

  return (
    <>
      {region ? (
        <View style={styles.mapFrame}>
          <AppMap
            center={region.center}
            zoom={region.zoom}
            accessibilityLabel={t('zonesTab.mapA11y', { count: list.length })}
            circles={list.map((zone, index) => ({
              id: zone.id,
              center: { latitude: zone.center.lat, longitude: zone.center.lng },
              radiusMeters: zone.radiusM,
              tone: ZONE_TONES[index % ZONE_TONES.length]?.tone,
              label: zone.name,
            }))}
          />
        </View>
      ) : null}

      {list.length === 0 ? (
        <EmptyState title={t('zonesTab.emptyTitle')} message={t('zonesTab.emptyMessage', { name: watch.childName })} icon="shield-outline" />
      ) : (
        list.map((zone, index) => {
          const look = ZONE_TONES[index % ZONE_TONES.length] ?? ZONE_TONES[0];
          return (
            <Card key={zone.id} style={styles.zone}>
              <View style={[styles.zoneIcon, { backgroundColor: look?.tint }]}>
                <Icon name={index === 0 ? 'home-outline' : 'location-outline'} color="text" />
              </View>
              <View style={styles.flex}>
                <AppText variant="bodyStrong" color="text">
                  {zone.name}
                </AppText>
                <AppText variant="small" color="textSecondary">
                  {detail(zone)}
                </AppText>
              </View>
              <Toggle
                value={zone.enabled}
                onValueChange={(enabled) => toggle.mutate({ geofenceId: zone.id, enabled })}
                accessibilityLabel={t('zonesTab.toggleA11y', { name: zone.name })}
              />
            </Card>
          );
        })
      )}
      <FormError message={serverError(toggle.error)} />
      <Button label={t('zonesTab.newZone')} icon="add" variant="outline" onPress={onNewGeofence} />
      <View style={styles.note}>
        <Icon name="checkmark-done-outline" size={18} color="textSecondary" />
        <AppText variant="small" color="textSecondary" style={styles.flex}>
          {t('zonesTab.confirmNote')}
        </AppText>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  mapFrame: { height: MAP_HEIGHT, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.mapGround },
  zone: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  zoneIcon: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  note: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
});
