import { createMockLocationRepository } from './repository.mock';
import type { Position, Trip } from './types';

export interface LocationRepository {
  /** Latest known position. null: the watch never reported one. */
  getLastPosition(watchId: string): Promise<Position | null>;
  /**
   * Trip of a local day ("YYYY-MM-DD"), or the most recent one without a day.
   * null: the child did not move that day.
   */
  getTrip(watchId: string, day?: string): Promise<Trip | null>;
  /** Erases every past trip of the account's watches (the last known position stays). */
  clearHistory(): Promise<void>;
}

export const locationRepository: LocationRepository = createMockLocationRepository();
