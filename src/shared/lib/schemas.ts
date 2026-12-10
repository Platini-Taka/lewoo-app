import { z } from 'zod';

/** Zod building blocks shared by the domains. */

export const idSchema = z.string().min(1);

/** ISO 8601 timestamp with offset or Z, e.g. "2026-12-10T07:42:00.000Z". */
export const isoDateTimeSchema = z.iso.datetime({ offset: true });

/** "07:30" (24 h). */
export const timeOfDaySchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Expected HH:MM');

/** ISO weekday: 1 = Monday … 7 = Sunday. */
export const weekdaySchema = z.number().int().min(1).max(7);

export const latLngSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

/**
 * A phone number as the app may display it: always masked, never in full.
 * "+237 6•• •• 41 12". Guards the mocks (and later the API) against real numbers.
 */
export const maskedPhoneSchema = z.string().regex(/^\+237 6•• •• \d{2} \d{2}$/, 'Phone numbers must be masked');

/** Weekly time window, e.g. school hours. */
export const weeklyScheduleSchema = z.object({
  days: z.array(weekdaySchema).min(1),
  from: timeOfDaySchema,
  to: timeOfDaySchema,
});

export type WeeklySchedule = z.infer<typeof weeklyScheduleSchema>;

/** How the watch computed a position: satellite GPS, nearby WiFi, or mobile antenna (LBS, least precise). */
export const locationSourceSchema = z.enum(['gps', 'wifi', 'lbs']);

export type LocationSource = z.infer<typeof locationSourceSchema>;

/** Health measures a watch can take (see each watch's capabilities.healthMetrics). */
export const healthMetricSchema = z.enum(['heart', 'oxygen', 'temperature', 'sleep', 'activity']);

export type HealthMetric = z.infer<typeof healthMetricSchema>;
