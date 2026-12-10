import { AppError } from '@/shared/lib/errors';

import type { Watch, WatchSettings, WatchSettingsPatch } from './types';

/** Applies a settings change, refusing anything the watch cannot do. */
export function applySettingsPatch(watch: Watch, patch: WatchSettingsPatch): WatchSettings {
  const next: WatchSettings = { ...watch.settings, ...patch };
  if (next.alarms.length > watch.capabilities.maxAlarms) {
    throw new AppError('limit_reached', 'Too many alarms', { limit: watch.capabilities.maxAlarms });
  }
  return next;
}
