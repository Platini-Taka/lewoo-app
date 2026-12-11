import { z } from 'zod';

import { healthMetricSchema, idSchema, isoDateTimeSchema, timeOfDaySchema, weekdaySchema } from '@/shared/lib/schemas';

/** The parent's answer to "Track Nathan's health?". Without consent, no health data is shown. */
export const healthConsentSchema = z.object({
  watchId: idSchema,
  granted: z.boolean(),
  /** null: never answered, or "Later". */
  decidedAt: isoDateTimeSchema.nullable(),
});

/** Health alerts a parent may turn on. All off by default, no threshold pre-filled. */
export const HEALTH_ALERT_KINDS = ['heartHigh', 'temperatureHigh', 'oxygenLow'] as const;

export const healthAlertKindSchema = z.enum(HEALTH_ALERT_KINDS);

export const healthAlertRuleSchema = z.object({
  enabled: z.boolean(),
  /** Chosen by the parent. The app never suggests a medical value. */
  threshold: z.number().positive().nullable(),
});

export const healthAlertSettingsSchema = z
  .object({
    watchId: idSchema,
    rules: z.object({
      heartHigh: healthAlertRuleSchema,
      temperatureHigh: healthAlertRuleSchema,
      oxygenLow: healthAlertRuleSchema,
    }),
    channels: z.object({ notification: z.boolean(), sms: z.boolean() }),
  })
  .refine((settings) => HEALTH_ALERT_KINDS.every((kind) => !settings.rules[kind].enabled || settings.rules[kind].threshold !== null), {
    message: 'An enabled alert needs a threshold',
    path: ['rules'],
  })
  .refine(
    (settings) =>
      !HEALTH_ALERT_KINDS.some((kind) => settings.rules[kind].enabled) || settings.channels.notification || settings.channels.sms,
    { message: 'An enabled alert needs a channel', path: ['channels'] },
  );

/** How long health measures are kept (privacy screen). */
export const healthDataPolicySchema = z.object({
  retentionDays: z.number().int().positive(),
});

// ---------------------------------------------------------------- measures

/**
 * A translated sentence: an i18n key and its values. Times ("12:30") and durations
 * (minutes) are formatted by the screen in the user's language.
 */
export const textParamSchema = z.union([
  z.number(),
  z.object({ time: timeOfDaySchema }),
  z.object({ minutes: z.number().nonnegative() }),
]);

export const i18nTextSchema = z.object({
  key: z.string().min(1),
  params: z.record(z.string(), textParamSchema).optional(),
});

/** bpm, %, °C, steps; sleep durations in minutes. */
export const metricUnitSchema = z.enum(['bpm', 'percent', 'celsius', 'steps', 'minutes']);

/** usual: inside the child's usual range; watch: outside it; unmeasured: the watch has no such sensor. */
export const metricStatusSchema = z.enum(['usual', 'watch', 'unmeasured']);

export const reliabilitySchema = z.enum(['good', 'medium', 'low']);

/** Line under the title of a detail screen. */
export const metricSubtitleSchema = z.enum(['lastMeasure', 'spo2', 'wrist', 'lastNight', 'today']);

const rangeSchema = z
  .tuple([z.number(), z.number()])
  .refine(([min, max]) => min <= max, { message: 'Range must be [min, max]' });

/** A point of a chart: a time of the day (curves, hours) or a weekday (nights). */
export const seriesPointSchema = z.object({
  label: z.union([z.object({ time: timeOfDaySchema }), z.object({ weekday: weekdaySchema })]),
  value: z.number(),
});

/** A key figure under a chart ("76 bpm · resting"). */
export const metricStatSchema = z.object({
  value: z.discriminatedUnion('kind', [
    z.object({ kind: z.literal('measure'), value: z.number(), unit: metricUnitSchema.nullable() }),
    z.object({ kind: z.literal('time'), time: timeOfDaySchema }),
    z.object({ kind: z.literal('duration'), minutes: z.number().nonnegative() }),
  ]),
  label: i18nTextSchema,
});

/** What the watch reported for one measure (simulated today, from the API later). No status: see rules.ts. */
export const metricReadingSchema = z.object({
  value: z.number().nullable(),
  unit: metricUnitSchema,
  subtitle: metricSubtitleSchema.optional(),
  /** The child's own usual range over the last 30 days. Never a medical norm. */
  usualRange: rangeSchema.optional(),
  /** Ends of the small rail drawn under the value. */
  scale: rangeSchema.optional(),
  /** Daily goal (activity). */
  goal: z.number().positive().optional(),
  series: z.array(seriesPointSchema).optional(),
  measuredAt: isoDateTimeSchema.optional(),
  reliability: reliabilitySchema.optional(),
  /** Sleep: bedtime and wake-up time. */
  window: z.object({ from: timeOfDaySchema, to: timeOfDaySchema }).optional(),
  stats: z.array(metricStatSchema).optional(),
  highlight: i18nTextSchema.optional(),
  about: i18nTextSchema.optional(),
});

/** A measure as screens show it: the reading plus its status, computed by rules.ts. */
export const metricSchema = metricReadingSchema.extend({
  key: healthMetricSchema,
  status: metricStatusSchema,
  /** Which side of the usual range a "watch" value is on. */
  direction: z.enum(['below', 'above']).nullable(),
});

export const heroKindSchema = z.enum(['heart', 'activity']);

/** Everything the watch reported for a child (simulated: one record per watch in the mock). */
export const healthReadingsSchema = z.object({
  watchId: idSchema,
  /** Simulated data: the screens show a "Demo" badge. */
  isDemo: z.boolean(),
  hero: z.object({ title: i18nTextSchema, text: i18nTextSchema }),
  readings: z.object({
    heart: metricReadingSchema.optional(),
    oxygen: metricReadingSchema.optional(),
    temperature: metricReadingSchema.optional(),
    sleep: metricReadingSchema.optional(),
    activity: metricReadingSchema.optional(),
  }),
});

/** Health home and detail screens. Safety and battery come from the watch and its position. */
export const healthSnapshotSchema = z.object({
  watchId: idSchema,
  isDemo: z.boolean(),
  hero: z.object({ kind: heroKindSchema, title: i18nTextSchema, text: i18nTextSchema }),
  metrics: z.object({
    heart: metricSchema,
    oxygen: metricSchema,
    temperature: metricSchema,
    sleep: metricSchema,
    activity: metricSchema,
  }),
});

// ---------------------------------------------------------------- form

const ruleFormSchema = z.object({ enabled: z.boolean(), threshold: z.string() });

/** "38,5" or "38.5" → 38.5. null when empty, not a number, or not positive. */
export function parseThreshold(text: string): number | null {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/** Health alerts form: thresholds typed as text, checked only when the alert is on. */
export const healthAlertsFormSchema = z
  .object({
    heartHigh: ruleFormSchema,
    temperatureHigh: ruleFormSchema,
    oxygenLow: ruleFormSchema,
    notification: z.boolean(),
    sms: z.boolean(),
  })
  .superRefine((value, ctx) => {
    for (const kind of HEALTH_ALERT_KINDS) {
      const rule = value[kind];
      if (!rule.enabled) continue;
      if (rule.threshold.trim() === '') {
        ctx.addIssue({ code: 'custom', message: 'validation.thresholdRequired', path: [kind, 'threshold'] });
      } else if (parseThreshold(rule.threshold) === null) {
        ctx.addIssue({ code: 'custom', message: 'validation.thresholdInvalid', path: [kind, 'threshold'] });
      }
    }
    if (HEALTH_ALERT_KINDS.some((kind) => value[kind].enabled) && !value.notification && !value.sms) {
      ctx.addIssue({ code: 'custom', message: 'validation.channelRequired', path: ['sms'] });
    }
  });
