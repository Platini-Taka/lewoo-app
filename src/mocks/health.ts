import type { HealthAlertSettings, HealthConsent, HealthDataPolicy } from '@/features/health';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from './family';
import { iso, daysBefore } from './time';

/** Both parents answered "Activate" when they set up the watches. */
export function buildHealthConsents(now: Date): HealthConsent[] {
  return [
    { watchId: NATHAN_WATCH_ID, granted: true, decidedAt: iso(daysBefore(now, 30)) },
    { watchId: GRACE_WATCH_ID, granted: true, decidedAt: iso(daysBefore(now, 30)) },
  ];
}

/** Health alerts as the app creates them: all off, no threshold, notification chosen. */
export function buildDefaultHealthAlertSettings(watchId: string): HealthAlertSettings {
  return {
    watchId,
    rules: {
      heartHigh: { enabled: false, threshold: null },
      temperatureHigh: { enabled: false, threshold: null },
      oxygenLow: { enabled: false, threshold: null },
    },
    channels: { notification: true, sms: false },
  };
}

export const HEALTH_DATA_POLICY: HealthDataPolicy = { retentionDays: 90 };
