import { z } from 'zod';

import { findOrThrow, simulate } from '@/mocks';
import { AppError } from '@/shared/lib/errors';

import type { WatchesRepository } from './repository';
import { applySettingsPatch } from './rules';
import { watchCommandSchema, watchSchema, watchSettingsPatchSchema } from './schemas';

/** Simulated implementation: reads the active scenario's dataset. Outputs are validated (and copied) by Zod. */
export function createMockWatchesRepository(): WatchesRepository {
  return {
    getWatches: () => simulate((db) => z.array(watchSchema).parse(db.watches)),

    getWatch: (watchId) =>
      simulate((db) => watchSchema.parse(findOrThrow(db.watches, (watch) => watch.id === watchId, 'Watch'))),

    updateSettings: (watchId, patch) =>
      simulate((db) => {
        const watch = findOrThrow(db.watches, (item) => item.id === watchId, 'Watch');
        const updated = { ...watch, settings: applySettingsPatch(watch, watchSettingsPatchSchema.parse(patch)) };
        db.watches = db.watches.map((item) => (item.id === watchId ? updated : item));
        return watchSchema.parse(updated);
      }),

    sendCommand: (watchId, command) =>
      simulate((db) => {
        const watch = findOrThrow(db.watches, (item) => item.id === watchId, 'Watch');
        watchCommandSchema.parse(command);
        if (!watch.online) throw new AppError('watch_offline', 'The watch is offline');
        if (command === 'take_photo' && !watch.capabilities.remotePhoto) {
          throw new AppError('unsupported', 'Remote photo not supported');
        }
        return { acceptedAt: new Date().toISOString() };
      }),
  };
}
