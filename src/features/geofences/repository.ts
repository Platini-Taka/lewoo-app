import { createMockGeofencesRepository } from './repository.mock';
import type { Geofence, NewGeofence } from './types';

export interface GeofencesRepository {
  getGeofences(watchId: string): Promise<Geofence[]>;
  /** Fails with limit_reached (too many zones) or invalid_input (radius too small). */
  createGeofence(input: NewGeofence): Promise<Geofence>;
  deleteGeofence(geofenceId: string): Promise<void>;
  /** Switches the zone's alerts on or off. */
  setGeofenceEnabled(geofenceId: string, enabled: boolean): Promise<Geofence>;
}

export const geofencesRepository: GeofencesRepository = createMockGeofencesRepository();
