import { simulate } from '@/mocks';

import type { LocationRepository } from './repository';
import { positionSchema, tripSchema } from './schemas';

export function createMockLocationRepository(): LocationRepository {
  return {
    getLastPosition: (watchId) =>
      simulate((db) => {
        const position = db.lastPositions.find((item) => item.watchId === watchId);
        return position ? positionSchema.parse(position) : null;
      }),

    getTrip: (watchId) =>
      simulate((db) => {
        const trip = db.trips.find((item) => item.watchId === watchId);
        return trip ? tripSchema.parse(trip) : null;
      }),
  };
}
