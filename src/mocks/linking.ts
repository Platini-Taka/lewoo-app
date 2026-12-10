import type { Position } from '@/features/location';
import type { MobileOperator, Watch } from '@/features/watches';
import { DEFAULT_WATCH_CAPABILITIES } from '@/features/watches/capabilities';

import { PLACES } from './places';
import { iso } from './time';

/** A newly linked watch: online, charged, default settings, at home. */
export function buildLinkedWatch(input: {
  id: string;
  childName: string;
  operator: MobileOperator;
  simPhoneMasked: string;
  now: Date;
}): Watch {
  return {
    id: input.id,
    childName: input.childName,
    initial: input.childName.charAt(0).toUpperCase(),
    model: 'Lewoo Kids 4G',
    firmware: 'V1.0',
    online: true,
    lastSeenAt: iso(input.now),
    battery: 82,
    network: { type: '4g', operator: input.operator, signal: 3 },
    capabilities: { ...DEFAULT_WATCH_CAPABILITIES },
    settings: {
      locationIntervalMin: 10,
      classMode: { enabled: false, days: [], periods: [] },
      nightMode: { enabled: false, from: '21:00', to: '06:30' },
      alarms: [],
    },
    simPhoneMasked: input.simPhoneMasked,
  };
}

/** First position sent by a newly linked watch. */
export function buildFirstPosition(watchId: string, recordedAt: Date): Position {
  return {
    watchId,
    lat: PLACES.home.lat - 0.0004,
    lng: PLACES.home.lng + 0.0003,
    source: 'gps',
    accuracyM: 12,
    recordedAt: iso(recordedAt),
    placeLabel: PLACES.home.label,
  };
}
