import { z } from 'zod';

import { idSchema, isoDateTimeSchema } from '@/shared/lib/schemas';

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
