import type { z } from 'zod';

import type { WeeklySchedule } from '@/shared/lib/schemas';

import type { geofenceFormSchema, geofenceSchema, newGeofenceSchema } from './schemas';

export type Geofence = z.infer<typeof geofenceSchema>;
export type NewGeofence = z.infer<typeof newGeofenceSchema>;
export type { WeeklySchedule };
export type GeofenceFormInput = z.input<typeof geofenceFormSchema>;
