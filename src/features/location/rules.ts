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
