import { describe, expect, it } from '@jest/globals';

import type { WatchCapabilities } from '@/features/watches';

import { firstFreeSosSlot, sosSlots } from '../rules';
import type { Contact } from '../types';

const DEFAULT_CAPABILITIES_FOR_TESTS: WatchCapabilities = {
  maxContacts: 15,
  maxSosNumbers: 3,
  maxGeofences: 3,
  minGeofenceRadiusM: 200,
  voiceMaxSeconds: 15,
  textMaxChars: 30,
  maxAlarms: 3,
  videoCall: true,
  remotePhoto: true,
  healthMetrics: ['activity', 'sleep'],
};

const contact = (id: string, sosOrder: Contact['sosOrder']): Contact => ({
  id,
  watchId: 'watch-1',
  name: id,
  phoneMasked: '+237 6•• •• 00 00',
  canCall: true,
  sosOrder,
});

describe('contacts rules', () => {
  it('sosSlots follows the watch limit', () => {
    expect(sosSlots(DEFAULT_CAPABILITIES_FOR_TESTS)).toEqual([1, 2, 3]);
    expect(sosSlots({ ...DEFAULT_CAPABILITIES_FOR_TESTS, maxSosNumbers: 2 })).toEqual([1, 2]);
  });

  it('firstFreeSosSlot fills holes first, null when full', () => {
    expect(firstFreeSosSlot([contact('a', 1), contact('b', 3)], DEFAULT_CAPABILITIES_FOR_TESTS)).toBe(2);
    expect(firstFreeSosSlot([contact('a', 1), contact('b', 2), contact('c', 3)], DEFAULT_CAPABILITIES_FOR_TESTS)).toBeNull();
  });
});
