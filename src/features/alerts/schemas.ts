import { z } from 'zod';

import { idSchema, isoDateTimeSchema, locationSourceSchema } from '@/shared/lib/schemas';

const alertBase = z.object({
  id: idSchema,
  watchId: idSchema,
  createdAt: isoDateTimeSchema,
  read: z.boolean(),
  /** Member who said "I'm on it". null: nobody yet. */
  handledBy: idSchema.nullable(),
});

const alertPositionSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  source: locationSourceSchema,
  accuracyM: z.number().positive(),
  placeLabel: z.string().min(1),
});

/** Steps of an SOS, in order: shown as a timeline and shared with every adult. */
export const sosEventSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('pressed'), at: isoDateTimeSchema, source: locationSourceSchema }),
  z.object({ kind: z.literal('alert_sent'), at: isoDateTimeSchema, recipientCount: z.number().int().nonnegative() }),
  z.object({
    kind: z.literal('call'),
    at: isoDateTimeSchema,
    contactName: z.string().min(1),
    status: z.enum(['no_answer', 'in_progress', 'answered']),
  }),
  z.object({ kind: z.literal('sms_fallback'), at: isoDateTimeSchema }),
  z.object({ kind: z.literal('handled'), at: isoDateTimeSchema, memberId: idSchema }),
]);

/** The call the watch is making right now (it dials the SOS numbers in order). */
const sosCallSchema = z.object({
  contactName: z.string().min(1),
  sosOrder: z.number().int().min(1),
  sosCount: z.number().int().min(1),
});

/** Details depend on the alert type (discriminated by `type`). */
export const alertSchema = z.discriminatedUnion('type', [
  alertBase.extend({
    type: z.literal('sos'),
    details: z.object({
      position: alertPositionSchema,
      currentCall: sosCallSchema.nullable(),
      /** Adults who received the alert (the current user included). */
      notifiedMemberIds: z.array(idSchema),
      timeline: z.array(sosEventSchema),
    }),
  }),
  alertBase.extend({
    type: z.literal('geofence_enter'),
    details: z.object({ geofenceId: idSchema, geofenceName: z.string() }),
  }),
  alertBase.extend({
    type: z.literal('geofence_exit'),
    details: z.object({ geofenceId: idSchema, geofenceName: z.string() }),
  }),
  alertBase.extend({
    type: z.literal('low_battery'),
    details: z.object({ batteryLevel: z.number().int().min(0).max(100) }),
  }),
  alertBase.extend({
    type: z.literal('offline'),
    details: z.object({ lastSeenAt: isoDateTimeSchema }),
  }),
  alertBase.extend({
    type: z.literal('message'),
    details: z.object({ messageId: idSchema, kind: z.enum(['voice', 'text']) }),
  }),
]);

export const alertTypeSchema = z.enum(['sos', 'geofence_enter', 'geofence_exit', 'low_battery', 'offline', 'message']);
