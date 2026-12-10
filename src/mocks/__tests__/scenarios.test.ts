import { describe, expect, it } from '@jest/globals';
import { z } from 'zod';

import { memberSchema } from '@/features/access/schemas';
import { alertSchema } from '@/features/alerts/schemas';
import { sessionSchema } from '@/features/auth/schemas';
import { messageSchema } from '@/features/chat/schemas';
import { contactSchema } from '@/features/contacts/schemas';
import { geofenceSchema } from '@/features/geofences/schemas';
import { positionSchema, tripSchema } from '@/features/location/schemas';
import { watchSchema } from '@/features/watches/schemas';
import { SCENARIOS } from '@/store';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from '../family';
import { buildScenario } from '../scenarios';

describe('simulated scenarios', () => {
  it.each(SCENARIOS)('"%s" matches every Zod schema', (scenario) => {
    const db = buildScenario(scenario);
    expect(() => {
      sessionSchema.nullable().parse(db.session);
      z.array(watchSchema).parse(db.watches);
      z.array(positionSchema).parse(db.lastPositions);
      z.array(tripSchema).parse(db.trips);
      z.array(geofenceSchema).parse(db.geofences);
      z.array(alertSchema).parse(db.alerts);
      z.array(contactSchema).parse(db.contacts);
      z.array(messageSchema).parse(db.messages);
      z.array(memberSchema).parse(db.members);
    }).not.toThrow();
  });

  it('contains no unmasked phone number', () => {
    // Every text value of every scenario (numbers are coordinates, not phone numbers).
    const texts: string[] = [];
    JSON.stringify(
      SCENARIOS.map((scenario) => buildScenario(scenario)),
      (_key, value: unknown) => {
        if (typeof value === 'string') texts.push(value);
        return value;
      },
    );
    const fullNumber = /6\d{2} ?\d{2} ?\d{2} ?\d{2}/;
    expect(texts.filter((text) => fullNumber.test(text))).toEqual([]);
    expect(texts.length).toBeGreaterThan(100);
  });

  it('never dates an event in the future', () => {
    const now = new Date();
    const db = buildScenario('sos', now);
    const timestamps = [
      ...db.alerts.map((alert) => alert.createdAt),
      ...db.messages.map((message) => message.sentAt),
      ...db.lastPositions.map((position) => position.recordedAt),
      ...db.trips.flatMap((trip) => trip.positions.map((position) => position.recordedAt)),
    ];
    for (const timestamp of timestamps) {
      expect(Date.parse(timestamp)).toBeLessThanOrEqual(now.getTime());
    }
  });

  it('describes the family of CLAUDE.md', () => {
    const normal = buildScenario('normal');
    const nathan = normal.watches.find((watch) => watch.id === NATHAN_WATCH_ID);
    expect(nathan).toMatchObject({ childName: 'Nathan', online: true, battery: 76 });
    expect(normal.lastPositions.find((p) => p.watchId === NATHAN_WATCH_ID)).toMatchObject({
      source: 'gps',
      accuracyM: 8,
    });
    expect(normal.members.map((member) => member.role)).toEqual(['admin', 'parent', 'viewer']);

    const offline = buildScenario('offline');
    const grace = offline.watches.find((watch) => watch.id === GRACE_WATCH_ID);
    expect(grace).toMatchObject({ online: false, battery: 8 });
    expect(new Date(grace?.lastSeenAt ?? '').getHours()).toBe(14);
    expect(new Date(grace?.lastSeenAt ?? '').getMinutes()).toBe(12);
  });

  it('"empty" has a session but no watch', () => {
    const db = buildScenario('empty');
    expect(db.session).not.toBeNull();
    expect(db.watches).toHaveLength(0);
  });
});
