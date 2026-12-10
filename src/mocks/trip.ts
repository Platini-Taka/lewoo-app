import type { Position } from '@/features/location';

import { PLACES, type MockPlace } from './places';
import { addMinutes, iso } from './time';

/** Nathan's way to school: 27 positions from 6:58 to 7:42 (44 min). */
export const TRIP_POSITION_COUNT = 27;
export const TRIP_DURATION_MIN = 44;

/** Waypoints with their minute offset from departure. */
const WAYPOINTS: readonly { at: number; place: MockPlace }[] = [
  { at: 0, place: PLACES.home },
  { at: 17, place: PLACES.akwa },
  { at: 33, place: PLACES.bonanjo },
  { at: 44, place: PLACES.school },
];

/** Index of the antenna-only fix (LBS, 400 m) around 7:15, and of the WiFi fix around 7:31. */
export const LBS_INDEX = 10;
const WIFI_INDEX = 19;

function interpolate(minute: number): { lat: number; lng: number; label: string } {
  for (let i = 1; i < WAYPOINTS.length; i += 1) {
    const from = WAYPOINTS[i - 1];
    const to = WAYPOINTS[i];
    if (minute <= to.at) {
      const ratio = (minute - from.at) / (to.at - from.at);
      return {
        lat: from.place.lat + (to.place.lat - from.place.lat) * ratio,
        lng: from.place.lng + (to.place.lng - from.place.lng) * ratio,
        label: ratio < 0.5 ? from.place.label : to.place.label,
      };
    }
  }
  const last = WAYPOINTS[WAYPOINTS.length - 1].place;
  return { lat: last.lat, lng: last.lng, label: last.label };
}

export function buildSchoolTrip(watchId: string, departure: Date): Position[] {
  return Array.from({ length: TRIP_POSITION_COUNT }, (_, index) => {
    const minute = (index * TRIP_DURATION_MIN) / (TRIP_POSITION_COUNT - 1);
    const point = interpolate(minute);
    // Small deterministic wobble so the line does not look ruler-drawn (~20 m).
    const wobble = Math.sin(index * 1.7) * 0.00018;
    const base = {
      watchId,
      lat: point.lat + wobble,
      lng: point.lng - wobble,
      recordedAt: iso(addMinutes(departure, Math.round(minute))),
      placeLabel: point.label,
    };
    if (index === 0) return { ...base, lat: PLACES.home.lat, lng: PLACES.home.lng, source: 'gps', accuracyM: 6 };
    if (index === TRIP_POSITION_COUNT - 1) {
      return { ...base, lat: PLACES.school.lat, lng: PLACES.school.lng, source: 'gps', accuracyM: 8 };
    }
    // Antenna fix: the reported point is ~280 m off, with a 400 m accuracy circle.
    if (index === LBS_INDEX) return { ...base, lat: base.lat + 0.0025, source: 'lbs', accuracyM: 400 };
    if (index === WIFI_INDEX) return { ...base, source: 'wifi', accuracyM: 30 };
    return { ...base, source: 'gps', accuracyM: 8 + (index % 4) * 2 };
  });
}
