import type { WatchSettings } from '@/features/watches';
import { minutesBetween } from '@/shared/lib/dates';
import { pathLengthMeters } from '@/shared/lib/distances';

import type { Position, Trip } from './types';

/**
 * Positions less precise than this (typically LBS / antenna) are drawn but not
 * counted in the distance: a 400 m jump would add fake metres.
 */
export const MAX_ACCURACY_FOR_DISTANCE_M = 100;

export function buildTrip(watchId: string, positions: Position[]): Trip {
  const sorted = [...positions].sort((a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt));
  const precise = sorted.filter((position) => position.accuracyM <= MAX_ACCURACY_FOR_DISTANCE_M);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  return {
    watchId,
    positions: sorted,
    distanceM: Math.round(pathLengthMeters(precise)),
    durationMin: first && last ? minutesBetween(first.recordedAt, last.recordedAt) : 0,
  };
}

/**
 * Steps shown under a trip: departure, arrival and every imprecise position
 * (wifi, antenna), so parents see where the trace can be trusted less.
 */
export function historySteps(trip: Trip): Position[] {
  const last = trip.positions.length - 1;
  return trip.positions.filter((position, index) => index === 0 || index === last || position.source !== 'gps');
}

/** Class mode in force right now: the end of the current period ("12:00"), or null. */
export function activeClassPeriodEnd(settings: WatchSettings, now: Date = new Date()): string | null {
  const { classMode } = settings;
  if (!classMode.enabled) return null;
  const isoDay = now.getDay() === 0 ? 7 : now.getDay();
  if (!classMode.days.includes(isoDay)) return null;
  const current = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return classMode.periods.find((period) => period.from <= current && current < period.to)?.to ?? null;
}
