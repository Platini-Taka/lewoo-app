import type { z } from 'zod';

import type {
  alarmSchema,
  locationIntervalSchema,
  watchCapabilitiesSchema,
  watchCommandSchema,
  watchNetworkSchema,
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
