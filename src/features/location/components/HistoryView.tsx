import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { useGeofences, type Geofence } from '@/features/geofences';
import { MissingWatchState, useWatch } from '@/features/watches';
import { useTimeText } from '@/shared/i18n';
import { lastDays, localDayKey } from '@/shared/lib/dates';
import { isInsideCircle } from '@/shared/lib/distances';
import { formatDistance } from '@/shared/lib/formatting';
import { AppMap, fitRegion } from '@/shared/map';
import { colors, radius, spacing } from '@/shared/theme';
import {
  AppText,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  FormScreen,
  Icon,
  LoadingState,
  ScreenHeading,
} from '@/shared/ui';

import { useTrip } from '../hooks';
import { historySteps } from '../rules';
import type { Position, Trip } from '../types';

export interface HistoryViewProps {
  watchId: string | undefined;
  onBack: () => void;
  /** Shown under the title (Position tab: Map / Trips / Zones switch). */
  header?: ReactNode;
}

const DAY_COUNT = 5;
const MAP_HEIGHT = 240;

/** A child's trips, day by day: route on the map, key figures, steps with their source. */
export function HistoryView({ watchId, onBack, header }: HistoryViewProps) {
  const { t, i18n } = useTranslation();
  const watch = useWatch(watchId);
  const geofences = useGeofences(watchId);
  const [days] = useState(() => lastDays(DAY_COUNT));
  const todayKey = localDayKey(days[days.length - 1] ?? new Date());
  const [day, setDay] = useState(todayKey);
  const trip = useTrip(watchId, day);
  const name = watch.data?.childName;

  const dayLabel = (date: Date) => {
    const key = localDayKey(date);
    if (key === todayKey) return t('history.today');
    return date.toLocaleDateString(i18n.language, { weekday: 'short', day: 'numeric' });
  };

  const body = () => {
    if (!watchId) return <MissingWatchState />;
    if (watch.isPending || trip.isPending) return <LoadingState />;
    if (watch.isError || trip.isError) {
      return (
        <ErrorState
          onRetry={() => {
            void watch.refetch();
            void trip.refetch();
          }}
        />
      );
    }
    if (!watch.data) return <EmptyState title={t('offline.noWatch')} icon="watch-outline" />;
    if (!trip.data) {
      return (
        <EmptyState
          title={t('history.emptyTitle')}
          message={t('history.emptyDescription', { name: watch.data.childName })}
          icon="footsteps-outline"
        />
      );
    }
    return <TripDetails trip={trip.data} zones={geofences.data ?? []} initial={watch.data.childName.charAt(0)} />;
  };

  return (
    <FormScreen onBack={onBack}>
      <ScreenHeading title={name ? t('history.title', { name }) : t('screens.history')} />
      {header}
      <View style={styles.days} accessibilityRole="tablist">
        {days.map((date) => {
          const key = localDayKey(date);
          return (
            <Chip
              key={key}
              label={dayLabel(date)}
              selected={key === day}
              onPress={() => setDay(key)}
              accessibilityLabel={date.toLocaleDateString(i18n.language, { weekday: 'long', day: 'numeric', month: 'long' })}
            />
          );
        })}
      </View>
      {body()}
    </FormScreen>
  );
}

function TripDetails({ trip, zones, initial }: { trip: Trip; zones: Geofence[]; initial: string }) {
  const { t, i18n } = useTranslation();
  const { clock } = useTimeText();
  const { width } = useWindowDimensions();
  const coordinates = trip.positions.map((position) => ({ latitude: position.lat, longitude: position.lng }));
  const region = fitRegion(coordinates, width - spacing.lg * 2, MAP_HEIGHT);
  const first = trip.positions[0];
  const last = trip.positions[trip.positions.length - 1];
  const steps = historySteps(trip);

  const zoneOf = (position: Position) =>
    zones.find((zone) => isInsideCircle(position, zone.center, zone.radiusM))?.name;

  return (
    <>
      <View style={styles.mapFrame}>
        <AppMap
          center={region.center}
          zoom={region.zoom}
          route={{ id: 'trip', coordinates, accessibilityLabel: t('history.routeA11y') }}
          markers={[
            ...(first
              ? [
                  {
                    id: 'start',
                    coordinate: { latitude: first.lat, longitude: first.lng },
                    tone: 'offline' as const,
                    accessibilityLabel: t('history.startA11y', { time: clock(first.recordedAt) }),
                  },
                ]
              : []),
            ...(last
              ? [
                  {
                    id: 'end',
                    coordinate: { latitude: last.lat, longitude: last.lng },
                    initial,
                    accessibilityLabel: t('history.endA11y', { time: clock(last.recordedAt) }),
                  },
                ]
              : []),
          ]}
          accessibilityLabel={t('history.mapA11y')}
        />
      </View>

      <View style={styles.figures}>
        <Figure value={formatDistance(trip.distanceM, i18n.language)} label={t('history.distance')} />
        <Figure value={t('history.minutes', { count: trip.durationMin })} label={t('history.duration')} />
        <Figure value={String(trip.positions.length)} label={t('history.positions')} />
      </View>

      <AppText variant="overline" color="textSecondary">
        {t('history.steps')}
      </AppText>
      <Card padding="none">
        {steps.map((position, index) => {
          const approximate = position.source === 'lbs';
          const zone = zoneOf(position);
          const place = zone ? t('history.inZone', { zone }) : position.placeLabel;
          const detail = approximate
            ? t('history.approximate', { accuracy: position.accuracyM })
            : t('history.precise', { source: t(`sources.${position.source}`), accuracy: position.accuracyM });
          return (
            <View
              key={position.recordedAt}
              style={[styles.step, index < steps.length - 1 ? styles.stepDivider : null]}
              accessible
              accessibilityLabel={`${clock(position.recordedAt)}, ${place}, ${detail}`}
            >
              <AppText variant="label" color="textStrong" style={styles.stepTime}>
                {clock(position.recordedAt)}
              </AppText>
              <View style={[styles.dot, approximate ? styles.dotApproximate : null]} />
              <View style={styles.stepText}>
                <AppText variant="bodyStrong" color="textStrong">
                  {place}
                </AppText>
                <View style={styles.detail}>
                  {approximate ? <Icon name="radio-outline" size={14} color="warning" /> : null}
                  <AppText variant="small" color={approximate ? 'warning' : 'textSecondary'}>
                    {detail}
                  </AppText>
                </View>
              </View>
            </View>
          );
        })}
      </Card>
    </>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <Card style={styles.figure} accessibilityLabel={`${label} : ${value}`}>
      <AppText variant="headline" color="textStrong">
        {value}
      </AppText>
      <AppText variant="small" color="textSecondary">
        {label}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  mapFrame: { height: MAP_HEIGHT, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.mapGround },
  figures: { flexDirection: 'row', gap: spacing.sm },
  figure: { flex: 1, gap: spacing.xs },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, padding: spacing.lg },
  stepDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  stepTime: { width: 52 },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 5, backgroundColor: colors.primary },
  dotApproximate: { backgroundColor: colors.warning },
  stepText: { flex: 1, gap: 2 },
  detail: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
