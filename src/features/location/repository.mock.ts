import { simulate } from '@/mocks';
import { localDayKey } from '@/shared/lib/dates';

import type { LocationRepository } from './repository';
import { positionSchema, tripSchema } from './schemas';

export function createMockLocationRepository(): LocationRepository {
  return {
    getLastPosition: (watchId) =>
      simulate((db) => {
        const position = db.lastPositions.find((item) => item.watchId === watchId);
        return position ? positionSchema.parse(position) : null;
      }),

    getTrip: (watchId, day) =>
      simulate((db) => {
        const trips = db.trips
          .filter((item) => item.watchId === watchId)
          .sort((a, b) => Date.parse(b.positions[0]?.recordedAt ?? '') - Date.parse(a.positions[0]?.recordedAt ?? ''));
        const trip = day
          ? trips.find((item) => item.positions[0] && localDayKey(new Date(item.positions[0].recordedAt)) === day)
          : trips[0];
        return trip ? tripSchema.parse(trip) : null;
      }),

    clearHistory: () =>
      simulate((db) => {
        db.trips = [];
      }),
  };
}
