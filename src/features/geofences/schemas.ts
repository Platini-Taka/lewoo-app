import { z } from 'zod';

import { idSchema, latLngSchema, weeklyScheduleSchema } from '@/shared/lib/schemas';

export const geofenceSchema = z.object({
  id: idSchema,
  watchId: idSchema,
  name: z.string().trim().min(1).max(30),
  /** What the place is, when known: lets texts say "à l'école" / "à la maison". */
  kind: z.enum(['home', 'school', 'other']).optional(),
  center: latLngSchema,
  /** Radius in metres. Minimum: watch.capabilities.minGeofenceRadiusM (checked in rules.ts). */
  radiusM: z.number().positive(),
  alertOnEnter: z.boolean(),
  alertOnExit: z.boolean(),
  /** Active only in this window (school hours). null: always active. */
  schedule: weeklyScheduleSchema.nullable(),
  /** Alerts switched on for this zone (the zone stays drawn when off). */
  enabled: z.boolean(),
});

export const newGeofenceSchema = geofenceSchema.omit({ id: true });

/** New-zone form. Radius bounds come from the watch (rules.ts); centre comes from the map. */
export const geofenceFormSchema = z
  .object({
    name: z.string().trim().min(1, 'validation.required').max(30, 'validation.zoneNameTooLong'),
    radiusM: z.number().positive(),
    alertOnEnter: z.boolean(),
    alertOnExit: z.boolean(),
  })
  .refine((value) => value.alertOnEnter || value.alertOnExit, {
    message: 'validation.alertRequired',
    path: ['alertOnExit'],
  });
