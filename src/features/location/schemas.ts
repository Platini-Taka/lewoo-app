import { z } from 'zod';

import { idSchema, isoDateTimeSchema, locationSourceSchema } from '@/shared/lib/schemas';

export const positionSchema = z.object({
  watchId: idSchema,
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  /** gps (a few metres), wifi (tens of metres), lbs = mobile antenna (hundreds of metres). */
  source: locationSourceSchema,
  /** Accuracy radius in metres. */
  accuracyM: z.number().positive(),
  recordedAt: isoDateTimeSchema,
  /** Generic place name ("Bonapriso, Douala"), never a street address. */
  placeLabel: z.string().min(1),
});

export const tripSchema = z.object({
  watchId: idSchema,
  /** Positions in chronological order. */
  positions: z.array(positionSchema).min(2),
  /** Distance computed on precise positions only (see rules.ts). */
  distanceM: z.number().nonnegative(),
  durationMin: z.number().nonnegative(),
});
