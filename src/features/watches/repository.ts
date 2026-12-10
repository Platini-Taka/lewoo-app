import { createMockWatchesRepository } from './repository.mock';
import type { Watch, WatchCommand, WatchSettingsPatch } from './types';

/** Contract of the watches data source. A future HTTP implementation implements the same interface. */
export interface WatchesRepository {
  getWatches(): Promise<Watch[]>;
  getWatch(watchId: string): Promise<Watch>;
  updateSettings(watchId: string, patch: WatchSettingsPatch): Promise<Watch>;
  /** Remote action. Visible on the watch: the child always sees a photo or a call. */
  sendCommand(watchId: string, command: WatchCommand): Promise<{ acceptedAt: string }>;
}

/** The single binding point: swap for createHttpWatchesRepository() when the API exists. */
export const watchesRepository: WatchesRepository = createMockWatchesRepository();
