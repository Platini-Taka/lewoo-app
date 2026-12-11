import type { z } from 'zod';

import type { HealthMetric } from '@/shared/lib/schemas';

import type {
  heroKindSchema,
  i18nTextSchema,
  metricReadingSchema,
  metricSchema,
  metricStatSchema,
  metricStatusSchema,
  metricUnitSchema,
  healthReadingsSchema,
  healthSnapshotSchema,
  reliabilitySchema,
  seriesPointSchema,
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
export type I18nText = z.infer<typeof i18nTextSchema>;
export type MetricUnit = z.infer<typeof metricUnitSchema>;
export type MetricStatus = z.infer<typeof metricStatusSchema>;
export type Reliability = z.infer<typeof reliabilitySchema>;
export type SeriesPoint = z.infer<typeof seriesPointSchema>;
export type MetricStat = z.infer<typeof metricStatSchema>;
export type MetricReading = z.infer<typeof metricReadingSchema>;
export type Metric = z.infer<typeof metricSchema>;
export type HeroKind = z.infer<typeof heroKindSchema>;
export type HealthReadings = z.infer<typeof healthReadingsSchema>;
export type HealthSnapshot = z.infer<typeof healthSnapshotSchema>;
