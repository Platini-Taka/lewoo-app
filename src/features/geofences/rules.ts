import type { WatchCapabilities } from '@/features/watches';
import { AppError } from '@/shared/lib/errors';

import type { Geofence, NewGeofence } from './types';

/** Refuses a zone the watch cannot hold: too many zones, or radius below the minimum. */
export function assertCanCreateGeofence(
  existing: readonly Geofence[],
  capabilities: WatchCapabilities,
  input: NewGeofence,
): void {
  if (existing.length >= capabilities.maxGeofences) {
    throw new AppError('limit_reached', 'Geofence limit reached', { limit: capabilities.maxGeofences });
  }
  if (input.radiusM < capabilities.minGeofenceRadiusM) {
    throw new AppError('invalid_input', 'Radius below the minimum', { min: capabilities.minGeofenceRadiusM });
  }
  if (!input.alertOnEnter && !input.alertOnExit) {
    throw new AppError('invalid_input', 'A zone must alert on entry, exit or both');
  }
}
