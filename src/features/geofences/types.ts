import type { z } from 'zod';

import type { WeeklySchedule } from '@/shared/lib/schemas';

import type { geofenceSchema, newGeofenceSchema } from './schemas';

export type Geofence = z.infer<typeof geofenceSchema>;
export type NewGeofence = z.infer<typeof newGeofenceSchema>;
export type { WeeklySchedule };
