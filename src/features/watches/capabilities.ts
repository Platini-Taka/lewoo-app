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
  /** The current model counts steps and sleep only (no heart, oxygen or temperature sensor). */
  healthMetrics: ['activity', 'sleep'],
};

/** Watch with health sensors (demo): every measure. */
export const SENSOR_WATCH_HEALTH_METRICS: WatchCapabilities['healthMetrics'] = ['heart', 'oxygen', 'temperature', 'sleep', 'activity'];
