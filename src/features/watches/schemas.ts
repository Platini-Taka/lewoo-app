import { z } from 'zod';

import { idSchema, isoDateTimeSchema, timeOfDaySchema, weekdaySchema } from '@/shared/lib/schemas';

/** What the watch hardware allows. Defaults: capabilities.ts. */
export const watchCapabilitiesSchema = z.object({
  maxContacts: z.number().int().positive(),
  maxSosNumbers: z.number().int().positive(),
  maxGeofences: z.number().int().positive(),
  minGeofenceRadiusM: z.number().positive(),
  voiceMaxSeconds: z.number().int().positive(),
  textMaxChars: z.number().int().positive(),
  maxAlarms: z.number().int().nonnegative(),
  videoCall: z.boolean(),
  remotePhoto: z.boolean(),
});

export const watchNetworkSchema = z.object({
  type: z.enum(['4g', '3g', '2g', 'none']),
  operator: z.enum(['orange', 'mtn', 'camtel']),
  /** 0 (no signal) to 4 bars. */
  signal: z.number().int().min(0).max(4),
});

/** Location report interval, in minutes. 1 min drains the battery faster. */
export const locationIntervalSchema = z.union([z.literal(1), z.literal(10), z.literal(60)]);

export const alarmSchema = z.object({
  id: idSchema,
  time: timeOfDaySchema,
  days: z.array(weekdaySchema),
  enabled: z.boolean(),
});

const timeRangeSchema = z.object({ from: timeOfDaySchema, to: timeOfDaySchema });

export const watchSettingsSchema = z.object({
  locationIntervalMin: locationIntervalSchema,
  /** Class mode: incoming calls blocked during school periods. */
  classMode: z.object({
    enabled: z.boolean(),
    days: z.array(weekdaySchema),
    periods: z.array(timeRangeSchema),
  }),
  /** Night mode: network off overnight. */
  nightMode: timeRangeSchema.extend({ enabled: z.boolean() }),
  alarms: z.array(alarmSchema),
});

export const watchSchema = z
  .object({
    id: idSchema,
    childName: z.string().min(1),
    initial: z.string().length(1),
    model: z.string().min(1),
    firmware: z.string().min(1),
    online: z.boolean(),
    lastSeenAt: isoDateTimeSchema,
    /** Battery level, 0–100 %. */
    battery: z.number().int().min(0).max(100),
    network: watchNetworkSchema,
    capabilities: watchCapabilitiesSchema,
    settings: watchSettingsSchema,
  })
  .refine((watch) => watch.settings.alarms.length <= watch.capabilities.maxAlarms, {
    message: 'More alarms than the watch supports',
    path: ['settings', 'alarms'],
  });

export const watchSettingsPatchSchema = watchSettingsSchema.partial();

/**
 * Remote actions. The watch always shows the child when a photo is taken or a call
 * is in progress: there is no silent listening and no hidden photo.
 */
export const watchCommandSchema = z.enum(['ring', 'take_photo', 'power_off', 'locate_now']);
