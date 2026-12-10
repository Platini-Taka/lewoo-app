import { createMockWatchesRepository } from './repository.mock';
import type { NewWatch, Watch, WatchCommand, WatchLink, WatchSettingsPatch } from './types';

/** Contract of the watches data source. A future HTTP implementation implements the same interface. */
export interface WatchesRepository {
  getWatches(): Promise<Watch[]>;
  getWatch(watchId: string): Promise<Watch>;
  updateSettings(watchId: string, patch: WatchSettingsPatch): Promise<Watch>;
  /** Remote action. Visible on the watch: the child always sees a photo or a call. */
  sendCommand(watchId: string, command: WatchCommand): Promise<{ acceptedAt: string }>;
  /** Pairs a new watch from its 15-digit registration code. Fails with not_found if the code is unknown. */
  linkWatch(registrationCode: string): Promise<WatchLink>;
  /** Creates the child profile of a linked watch. */
  createWatch(input: NewWatch): Promise<Watch>;
}

/** The single binding point: swap for createHttpWatchesRepository() when the API exists. */
export const watchesRepository: WatchesRepository = createMockWatchesRepository();
