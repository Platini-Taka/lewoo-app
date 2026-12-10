import type { z } from 'zod';

import type {
  alarmSchema,
  childProfileSchema,
  guardianRelationSchema,
  linkWatchInputSchema,
  mobileOperatorSchema,
  newWatchSchema,
  watchLinkSchema,
  locationIntervalSchema,
  watchCapabilitiesSchema,
  watchActivitySchema,
  watchCommandSchema,
  watchNetworkSchema,
  watchRewardSchema,
  watchSchema,
  watchSettingsPatchSchema,
  watchSettingsSchema,
} from './schemas';

export type Watch = z.infer<typeof watchSchema>;
export type WatchCapabilities = z.infer<typeof watchCapabilitiesSchema>;
export type WatchNetwork = z.infer<typeof watchNetworkSchema>;
export type WatchSettings = z.infer<typeof watchSettingsSchema>;
export type WatchSettingsPatch = z.infer<typeof watchSettingsPatchSchema>;
export type LocationInterval = z.infer<typeof locationIntervalSchema>;
export type Alarm = z.infer<typeof alarmSchema>;
export type WatchCommand = z.infer<typeof watchCommandSchema>;
export type MobileOperator = z.infer<typeof mobileOperatorSchema>;
export type GuardianRelation = z.infer<typeof guardianRelationSchema>;
export type WatchLink = z.infer<typeof watchLinkSchema>;
export type NewWatch = z.infer<typeof newWatchSchema>;
/** Form values (before Zod transforms). */
export type LinkWatchFormInput = z.input<typeof linkWatchInputSchema>;
export type ChildProfileFormInput = z.input<typeof childProfileSchema>;

/** Ways to reach an offline watch through its SIM card. */
export type ReachMethod = 'wake_sms' | 'voice_call';
export type WatchActivity = z.infer<typeof watchActivitySchema>;
export type WatchReward = z.infer<typeof watchRewardSchema>;
