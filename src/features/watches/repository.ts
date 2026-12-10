import { createMockWatchesRepository } from './repository.mock';
import type {
  NewWatch,
  ReachMethod,
  Watch,
  WatchActivity,
  WatchCommand,
  WatchLink,
  WatchReward,
  WatchSettingsPatch,
} from './types';

/** Contract of the watches data source. A future HTTP implementation implements the same interface. */
export interface WatchesRepository {
  getWatches(): Promise<Watch[]>;
  getWatch(watchId: string): Promise<Watch>;
  updateSettings(watchId: string, patch: WatchSettingsPatch): Promise<Watch>;
  /** Remote action. Visible on the watch: the child always sees a photo or a call. */
  sendCommand(watchId: string, command: WatchCommand): Promise<{ acceptedAt: string }>;
  /** Pairs a new watch from its 15-digit registration code. Fails with not_found if the code is unknown. */
  linkWatch(registrationCode: string): Promise<WatchLink>;
  /**
   * Tries to reach an offline watch through its SIM card: wake-up SMS or voice call.
   * Both cost the account holder (SMS / call): the screen asks for confirmation first.
   */
  reachOfflineWatch(watchId: string, method: ReachMethod): Promise<{ sentAt: string }>;
  /** Creates the child profile of a linked watch. */
  createWatch(input: NewWatch): Promise<Watch>;
  /** Today's activity (steps, exercise, last night's sleep). Null if the watch sent none yet. */
  getActivity(watchId: string): Promise<WatchActivity | null>;
  /** Shows a reward on the watch screen. Free (data message), visible to the child. */
  sendReward(watchId: string, reward: WatchReward): Promise<{ sentAt: string }>;
}

/** The single binding point: swap for createHttpWatchesRepository() when the API exists. */
export const watchesRepository: WatchesRepository = createMockWatchesRepository();
