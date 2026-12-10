import { createMockLocationRepository } from './repository.mock';
import type { Position, Trip } from './types';

export interface LocationRepository {
  /** Latest known position. null: the watch never reported one. */
  getLastPosition(watchId: string): Promise<Position | null>;
  /** Today's trip. null: the child has not moved today. */
  getTrip(watchId: string): Promise<Trip | null>;
}

export const locationRepository: LocationRepository = createMockLocationRepository();
