import type { z } from 'zod';

import type { HealthMetric } from '@/shared/lib/schemas';

import type {
  healthAlertKindSchema,
  healthAlertRuleSchema,
  healthAlertSettingsSchema,
  healthAlertsFormSchema,
  healthConsentSchema,
  healthDataPolicySchema,
} from './schemas';

export type { HealthMetric };
export type HealthConsent = z.infer<typeof healthConsentSchema>;
export type HealthAlertKind = z.infer<typeof healthAlertKindSchema>;
export type HealthAlertRule = z.infer<typeof healthAlertRuleSchema>;
export type HealthAlertSettings = z.infer<typeof healthAlertSettingsSchema>;
export type HealthAlertsFormInput = z.infer<typeof healthAlertsFormSchema>;
export type HealthDataPolicy = z.infer<typeof healthDataPolicySchema>;
