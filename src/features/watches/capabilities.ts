import type { WatchCapabilities } from './types';

/**
 * Default capabilities of the supported watch model. Attached to every watch:
 * screens read `watch.capabilities`, never these constants.
 */
export const DEFAULT_WATCH_CAPABILITIES: WatchCapabilities = {
  maxContacts: 15,
  maxSosNumbers: 3,
  maxGeofences: 3,
  minGeofenceRadiusM: 200,
  voiceMaxSeconds: 15,
  textMaxChars: 30,
  maxAlarms: 3,
  videoCall: true,
  remotePhoto: true,
};
