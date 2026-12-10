import { z } from 'zod';

import { healthMetricSchema, idSchema, isoDateTimeSchema, maskedPhoneSchema, timeOfDaySchema, weekdaySchema } from '@/shared/lib/schemas';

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
  /** Health measures the watch sensors take. A measure missing here is shown as "not measured". */
  healthMetrics: z.array(healthMetricSchema),
});

export const mobileOperatorSchema = z.enum(['orange', 'mtn', 'camtel']);

export const watchNetworkSchema = z.object({
  type: z.enum(['4g', '3g', '2g', 'none']),
  operator: mobileOperatorSchema,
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
    /** Number of the watch's SIM card, masked. */
    simPhoneMasked: maskedPhoneSchema.optional(),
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

/** "REG CODE" printed on the watch label: 15 digits. */
export const registrationCodeSchema = z
  .string()
  .transform((value) => value.replace(/\s/g, ''))
  .pipe(z.string().min(1, 'validation.required').regex(/^\d{15}$/, 'validation.regCodeInvalid'));

export const linkWatchInputSchema = z.object({ registrationCode: registrationCodeSchema });

/** The watch answered: it can now be given a child profile. */
export const watchLinkSchema = z.object({
  linkId: idSchema,
  firstPositionAt: isoDateTimeSchema,
});

export const guardianRelationSchema = z.enum(['mother', 'father', 'guardian']);

/** Child profile form (step 5). */
export const childProfileSchema = z.object({
  childName: z.string().trim().min(2, 'validation.nameTooShort').max(20, 'validation.childNameTooLong'),
  simPhone: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^6\d{8}$/, 'validation.phoneInvalid')),
  relation: z.enum(guardianRelationSchema.options, 'validation.relationRequired'),
});

export const newWatchSchema = z.object({
  linkId: idSchema,
  childName: z.string().trim().min(2).max(20),
  /** National number, 9 digits. Only its masked form is kept. */
  simPhone: z.string().regex(/^6\d{8}$/),
  relation: guardianRelationSchema,
  operator: mobileOperatorSchema,
});

/** Local day "YYYY-MM-DD". */
const dayKeySchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Daily activity measured by the watch. Indicative figures, not medical data. */
export const watchActivitySchema = z.object({
  watchId: idSchema,
  day: dayKeySchema,
  steps: z.number().int().nonnegative(),
  stepGoal: z.number().int().positive(),
  distanceM: z.number().nonnegative(),
  exerciseMin: z.number().int().nonnegative(),
  /** The last 7 days, oldest first, today last. */
  week: z.array(z.object({ day: dayKeySchema, steps: z.number().int().nonnegative() })).length(7),
  /** Last night, null when the watch was not worn. */
  sleep: z.object({ bedtimeAt: isoDateTimeSchema, wakeUpAt: isoDateTimeSchema }).nullable(),
});

/** Reward shown on the watch screen (stars, applause): visible to the child, nothing else. */
export const watchRewardSchema = z.enum(['star', 'applause', 'trophy']);
