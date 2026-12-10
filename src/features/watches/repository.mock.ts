import { z } from 'zod';

import { buildFirstPosition, buildLinkedWatch, findOrThrow, nextMockId, simulate } from '@/mocks';
import { AppError } from '@/shared/lib/errors';
import { maskCameroonPhone } from '@/shared/lib/phone';

import type { WatchesRepository } from './repository';
import { applySettingsPatch } from './rules';
import {
  linkWatchInputSchema,
  newWatchSchema,
  watchActivitySchema,
  watchCommandSchema,
  watchLinkSchema,
  watchRewardSchema,
  watchSchema,
  watchSettingsPatchSchema,
} from './schemas';
import type { WatchLink } from './types';

/** Seconds between the pairing request and the watch's first position (simulated). */
const FIRST_POSITION_DELAY_S = 10;

/**
 * Simulated implementation: reads the active scenario's dataset. Outputs are validated (and copied) by Zod.
 * Pairing: any 15-digit code works, except codes starting with 0 (unknown watch).
 */
export function createMockWatchesRepository(): WatchesRepository {
  const pendingLinks = new Map<string, WatchLink>();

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

    linkWatch: (registrationCode) =>
      simulate(() => {
        const { registrationCode: code } = linkWatchInputSchema.parse({ registrationCode });
        if (code.startsWith('0')) throw new AppError('not_found', 'Unknown registration code');
        const link = watchLinkSchema.parse({
          linkId: nextMockId('link'),
          firstPositionAt: new Date(Date.now() - FIRST_POSITION_DELAY_S * 1000).toISOString(),
        });
        pendingLinks.set(link.linkId, link);
        return link;
      }),

    getActivity: (watchId) =>
      simulate((db) => {
        findOrThrow(db.watches, (item) => item.id === watchId, 'Watch');
        const activity = db.activities.find((item) => item.watchId === watchId);
        return activity ? watchActivitySchema.parse(activity) : null;
      }),

    sendReward: (watchId, reward) =>
      simulate((db) => {
        const watch = findOrThrow(db.watches, (item) => item.id === watchId, 'Watch');
        watchRewardSchema.parse(reward);
        if (!watch.online) throw new AppError('watch_offline', 'Watch offline');
        // Simulated: nothing reaches a real watch.
        return { sentAt: new Date().toISOString() };
      }),

    reachOfflineWatch: (watchId, method) =>
      simulate((db) => {
        findOrThrow(db.watches, (item) => item.id === watchId, 'Watch');
        if (method !== 'wake_sms' && method !== 'voice_call') throw new AppError('invalid_input', 'Unknown method');
        // Simulated: nothing is sent.
        return { sentAt: new Date().toISOString() };
      }),

    createWatch: (input) =>
      simulate((db) => {
        const data = newWatchSchema.parse(input);
        const link = pendingLinks.get(data.linkId);
        if (!link) throw new AppError('not_found', 'Unknown link');
        pendingLinks.delete(data.linkId);
        const watch = buildLinkedWatch({
          id: nextMockId('watch'),
          childName: data.childName,
          operator: data.operator,
          // The full number is never stored: only its masked form.
          simPhoneMasked: maskCameroonPhone(data.simPhone),
          now: new Date(),
        });
        db.watches = [...db.watches, watch];
        db.lastPositions = [...db.lastPositions, buildFirstPosition(watch.id, new Date(link.firstPositionAt))];
        return watchSchema.parse(watch);
      }),
  };
}
