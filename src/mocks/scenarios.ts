import { buildTrip } from '@/features/location/rules';
import type { ScenarioName } from '@/store';

import {
  GRACE_WATCH_ID,
  MEMBER_MOM_ID,
  NATHAN_WATCH_ID,
  buildBaseAlerts,
  buildContacts,
  buildGeofences,
  buildGraceAtHome,
  buildGraceWatch,
  graceLastSeen,
  buildMembers,
  buildMessages,
  buildNathanAtSchool,
  buildNathanTrip,
  buildInvitations,
  buildLocationViews,
  buildNathanWatch,
  momSession,
} from './family';
import { buildActivities } from './activity';
import { HEALTH_DATA_POLICY, buildGraceHealth, buildHealthConsents, buildNathanHealth } from './health';
import { PLACES } from './places';
import { daysBefore, iso, minutesBefore } from './time';
import type { MockDb } from './types';

/**
 * One dataset per scenario (developer menu):
 * - normal: Nathan at school (online, 76 %, GPS 8 m), Grâce's watch offline since 14:12 with
 *   8 % battery, last seen at home (mockups); its offline alert is already read.
 * - sos: Nathan pressed SOS one minute ago in Akwa (GPS 12 m), nobody handled it yet.
 * - offline: as normal, with Grâce's offline alert still unread.
 * - lowBattery: Grâce back online at home with 8 % battery.
 * - empty: signed in, no watch linked yet (onboarding).
 * - error: same data as normal, but every request fails (see runtime.ts).
 */
export function buildScenario(scenario: ScenarioName, now: Date = new Date()): MockDb {
  if (scenario === 'empty') {
    return {
      session: { ...momSession },
      watches: [],
      lastPositions: [],
      trips: [],
      geofences: [],
      alerts: [],
      contacts: [],
      messages: [],
      members: buildMembers().filter((member) => member.id === MEMBER_MOM_ID),
      activities: [],
      locationViews: [],
      invitations: [],
      healthConsents: [],
      healthAlertSettings: [],
      healthDataPolicy: { ...HEALTH_DATA_POLICY },
      healthReadings: [],
    };
  }

  const db: MockDb = {
    session: { ...momSession },
    watches: [buildNathanWatch(now), buildGraceWatch(now)],
    lastPositions: [buildNathanAtSchool(now), buildGraceAtHome(graceLastSeen(now))],
    // Way to school on 4 of the last 5 days (no trip 2 days ago: day off).
    trips: [0, 1, 3, 4].map((days) => buildTrip(NATHAN_WATCH_ID, buildNathanTrip(daysBefore(now, days)))),
    geofences: buildGeofences(),
    alerts: buildBaseAlerts(now),
    contacts: buildContacts(),
    messages: buildMessages(now),
    members: buildMembers(),
    activities: buildActivities(now),
    locationViews: buildLocationViews(now),
    invitations: buildInvitations(),
    healthConsents: buildHealthConsents(now),
    healthAlertSettings: [],
    healthDataPolicy: { ...HEALTH_DATA_POLICY },
    healthReadings: [buildNathanHealth(now), buildGraceHealth(now)],
  };

  switch (scenario) {
    case 'sos':
      applySos(db, now);
      break;
    case 'offline':
      addGraceOfflineAlert(db, now, false);
      break;
    case 'lowBattery':
      applyGraceLowBattery(db, now);
      break;
    case 'normal':
    case 'error':
      addGraceOfflineAlert(db, now, true);
      break;
  }
  return db;
}

function applySos(db: MockDb, now: Date): void {
  const pressed = minutesBefore(1, now);
  const pressedAt = iso(pressed);
  const after = (seconds: number) => iso(new Date(pressed.getTime() + seconds * 1000));
  const position = {
    lat: PLACES.sosSpot.lat,
    lng: PLACES.sosSpot.lng,
    source: 'gps' as const,
    accuracyM: 12,
    placeLabel: PLACES.sosSpot.label,
  };
  db.lastPositions = db.lastPositions.map((last) =>
    last.watchId === NATHAN_WATCH_ID ? { ...last, ...position, recordedAt: pressedAt } : last,
  );
  db.watches = db.watches.map((watch) =>
    watch.id === NATHAN_WATCH_ID ? { ...watch, lastSeenAt: pressedAt } : watch,
  );
  db.alerts.unshift({
    id: 'alert-nathan-sos',
    watchId: NATHAN_WATCH_ID,
    type: 'sos',
    createdAt: pressedAt,
    read: false,
    handledBy: null,
    details: {
      position,
      // The watch dials SOS 1, then 2, then 3. Maman did not answer: it is calling Papa.
      currentCall: { contactName: 'Papa', sosOrder: 2, sosCount: 3 },
      notifiedMemberIds: db.members.map((member) => member.id),
      timeline: [
        { kind: 'pressed', at: pressedAt, source: 'gps' },
        { kind: 'alert_sent', at: after(2), recipientCount: db.members.length },
        { kind: 'sms_fallback', at: after(3) },
        { kind: 'call', at: after(5), contactName: 'Maman', status: 'no_answer' },
        { kind: 'call', at: after(40), contactName: 'Papa', status: 'in_progress' },
      ],
    },
  });
}

function addGraceOfflineAlert(db: MockDb, now: Date, read: boolean): void {
  const lastSeen = graceLastSeen(now);
  db.alerts.unshift({
    id: 'alert-grace-offline',
    watchId: GRACE_WATCH_ID,
    type: 'offline',
    // Raised once the watch has been silent for 10 minutes.
    createdAt: iso(new Date(lastSeen.getTime() + 10 * 60_000)),
    read,
    handledBy: null,
    details: { lastSeenAt: iso(lastSeen) },
  });
}

function applyGraceLowBattery(db: MockDb, now: Date): void {
  const seen = minutesBefore(4, now);
  db.watches = db.watches.map((watch) =>
    watch.id === GRACE_WATCH_ID
      ? { ...watch, online: true, battery: 8, lastSeenAt: iso(seen), network: { type: '4g', operator: 'mtn', signal: 4 } }
      : watch,
  );
  db.lastPositions = db.lastPositions.map((last) => (last.watchId === GRACE_WATCH_ID ? buildGraceAtHome(seen) : last));
  db.alerts.unshift({
    id: 'alert-grace-battery',
    watchId: GRACE_WATCH_ID,
    type: 'low_battery',
    createdAt: iso(minutesBefore(15, now)),
    read: false,
    handledBy: null,
    details: { batteryLevel: 8 },
  });
}
