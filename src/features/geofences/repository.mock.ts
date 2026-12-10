import { z } from 'zod';

import { findOrThrow, nextMockId, simulate } from '@/mocks';

import type { GeofencesRepository } from './repository';
import { assertCanCreateGeofence } from './rules';
import { geofenceSchema, newGeofenceSchema } from './schemas';

export function createMockGeofencesRepository(): GeofencesRepository {
  return {
    getGeofences: (watchId) =>
      simulate((db) => z.array(geofenceSchema).parse(db.geofences.filter((zone) => zone.watchId === watchId))),

    createGeofence: (input) =>
      simulate((db) => {
        const data = newGeofenceSchema.parse(input);
        const watch = findOrThrow(db.watches, (item) => item.id === data.watchId, 'Watch');
        const existing = db.geofences.filter((zone) => zone.watchId === data.watchId);
        assertCanCreateGeofence(existing, watch.capabilities, data);
        const created = geofenceSchema.parse({ ...data, id: nextMockId('zone') });
        db.geofences = [...db.geofences, created];
        return created;
      }),

    deleteGeofence: (geofenceId) =>
      simulate((db) => {
        findOrThrow(db.geofences, (zone) => zone.id === geofenceId, 'Geofence');
        db.geofences = db.geofences.filter((zone) => zone.id !== geofenceId);
      }),

    setGeofenceEnabled: (geofenceId, enabled) =>
      simulate((db) => {
        const zone = findOrThrow(db.geofences, (item) => item.id === geofenceId, 'Geofence');
        const updated = { ...zone, enabled };
        db.geofences = db.geofences.map((item) => (item.id === geofenceId ? updated : item));
        return geofenceSchema.parse(updated);
      }),
  };
}
