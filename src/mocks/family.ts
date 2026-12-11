import type { Invitation, LocationView, Member } from '@/features/access';
import { ROLE_RIGHTS } from '@/features/access/rights';
import type { Alert } from '@/features/alerts';
import type { Session } from '@/features/auth';
import type { Message } from '@/features/chat';
import type { Contact } from '@/features/contacts';
import type { Geofence } from '@/features/geofences';
import type { Position } from '@/features/location';
import type { Watch, WatchSettings } from '@/features/watches';
import { DEFAULT_WATCH_CAPABILITIES, SENSOR_WATCH_HEALTH_METRICS } from '@/features/watches/capabilities';

import { PLACES } from './places';
import { daysBefore, iso, latestAt, minutesBefore } from './time';
import { TRIP_DURATION_MIN, buildSchoolTrip } from './trip';

/**
 * The sample family. No real personal data: generic Douala neighbourhoods,
 * masked phone numbers, initials instead of photos.
 */

export const NATHAN_WATCH_ID = 'watch-nathan';
export const GRACE_WATCH_ID = 'watch-grace';
export const MEMBER_MOM_ID = 'member-mom';
export const MEMBER_DAD_ID = 'member-dad';
export const MEMBER_AUNT_ID = 'member-aunt';

const PHONES = {
  mom: '+237 6•• •• 41 12',
  dad: '+237 6•• •• 08 57',
  aunt: '+237 6•• •• 63 20',
  grandma: '+237 6•• •• 19 74',
  uncle: '+237 6•• •• 52 03',
  school: '+237 6•• •• 30 15',
  neighbour: '+237 6•• •• 77 46',
} as const;

const WEEKDAYS = [1, 2, 3, 4, 5];

// ---------------------------------------------------------------- session & members

export const momSession: Session = { userId: MEMBER_MOM_ID, name: 'Aïcha', phoneMasked: PHONES.mom, plan: 'free' };

export function buildMembers(): Member[] {
  return [
    {
      id: MEMBER_MOM_ID,
      name: 'Maman',
      initial: 'M',
      role: 'admin',
      rights: ROLE_RIGHTS.admin,
      phoneMasked: PHONES.mom,
      status: 'active',
    },
    {
      id: MEMBER_DAD_ID,
      name: 'Papa',
      initial: 'P',
      role: 'parent',
      rights: ROLE_RIGHTS.parent,
      phoneMasked: PHONES.dad,
      status: 'active',
    },
    {
      id: MEMBER_AUNT_ID,
      name: 'Tante Mireille',
      initial: 'T',
      role: 'viewer',
      rights: ROLE_RIGHTS.viewer,
      phoneMasked: PHONES.aunt,
      status: 'active',
    },
  ];
}

// ---------------------------------------------------------------- watches

const nathanSettings: WatchSettings = {
  locationIntervalMin: 10,
  classMode: {
    enabled: true,
    days: WEEKDAYS,
    periods: [
      { from: '07:30', to: '12:00' },
      { from: '13:00', to: '15:30' },
    ],
  },
  nightMode: { enabled: true, from: '22:00', to: '06:00' },
  alarms: [{ id: 'alarm-nathan-1', time: '06:15', days: WEEKDAYS, enabled: false }],
};

const graceSettings: WatchSettings = {
  locationIntervalMin: 10,
  classMode: { enabled: false, days: WEEKDAYS, periods: [{ from: '08:00', to: '12:00' }] },
  nightMode: { enabled: true, from: '21:00', to: '06:30' },
  alarms: [],
};

export function buildNathanWatch(now: Date): Watch {
  return {
    id: NATHAN_WATCH_ID,
    childName: 'Nathan',
    initial: 'N',
    model: 'Lewoo Kids 4G',
    firmware: 'V1.0',
    online: true,
    lastSeenAt: iso(minutesBefore(2, now)),
    battery: 76,
    network: { type: '4g', operator: 'orange', signal: 3 },
    // Demo watch with health sensors (heart, oxygen, temperature).
    capabilities: { ...DEFAULT_WATCH_CAPABILITIES, healthMetrics: [...SENSOR_WATCH_HEALTH_METRICS] },
    settings: structuredCloneSettings(nathanSettings),
  };
}

/** Grâce's watch: offline since 14:12 with 8 % battery (mockups), steps and sleep only. */
export function buildGraceWatch(now: Date): Watch {
  return {
    id: GRACE_WATCH_ID,
    childName: 'Grâce',
    initial: 'G',
    model: 'Lewoo Kids 4G',
    firmware: 'V1.0',
    online: false,
    lastSeenAt: iso(graceLastSeen(now)),
    battery: 8,
    network: { type: 'none', operator: 'mtn', signal: 0 },
    capabilities: { ...DEFAULT_WATCH_CAPABILITIES },
    settings: structuredCloneSettings(graceSettings),
  };
}

/** Last time Grâce's watch reported: the latest 14:12. */
export function graceLastSeen(now: Date): Date {
  return latestAt(14, 12, now);
}

function structuredCloneSettings(settings: WatchSettings): WatchSettings {
  return {
    ...settings,
    classMode: { ...settings.classMode, days: [...settings.classMode.days], periods: [...settings.classMode.periods] },
    nightMode: { ...settings.nightMode },
    alarms: settings.alarms.map((alarm) => ({ ...alarm, days: [...alarm.days] })),
  };
}

// ---------------------------------------------------------------- positions

/** Arrival at school at the most recent 7:42; departure 44 minutes earlier. */
export function schoolTripDeparture(now: Date): Date {
  return minutesBefore(TRIP_DURATION_MIN, latestAt(7, 42, now));
}

export function buildNathanTrip(now: Date): Position[] {
  return buildSchoolTrip(NATHAN_WATCH_ID, schoolTripDeparture(now));
}

/** Nathan at school, GPS 8 m, two minutes ago. */
export function buildNathanAtSchool(now: Date): Position {
  return {
    watchId: NATHAN_WATCH_ID,
    lat: PLACES.school.lat,
    lng: PLACES.school.lng,
    source: 'gps',
    accuracyM: 8,
    recordedAt: iso(minutesBefore(2, now)),
    placeLabel: PLACES.school.label,
  };
}

export function buildGraceAtHome(recordedAt: Date): Position {
  return {
    watchId: GRACE_WATCH_ID,
    lat: PLACES.home.lat + 0.0003,
    lng: PLACES.home.lng - 0.0002,
    source: 'wifi',
    accuracyM: 25,
    recordedAt: iso(recordedAt),
    placeLabel: PLACES.home.label,
  };
}

// ---------------------------------------------------------------- geofences

export function buildGeofences(): Geofence[] {
  const home = { lat: PLACES.home.lat, lng: PLACES.home.lng };
  return [
    {
      id: 'zone-nathan-home',
      watchId: NATHAN_WATCH_ID,
      name: 'Maison',
      kind: 'home',
      center: home,
      radiusM: 250,
      alertOnEnter: true,
      alertOnExit: true,
      schedule: null,
      enabled: true,
    },
    {
      id: 'zone-nathan-school',
      watchId: NATHAN_WATCH_ID,
      name: 'École',
      kind: 'school',
      center: { lat: PLACES.school.lat, lng: PLACES.school.lng },
      radiusM: 300,
      alertOnEnter: true,
      alertOnExit: true,
      schedule: { days: WEEKDAYS, from: '07:00', to: '17:00' },
      enabled: true,
    },
    {
      id: 'zone-grace-home',
      watchId: GRACE_WATCH_ID,
      name: 'Maison',
      kind: 'home',
      center: home,
      radiusM: 250,
      alertOnEnter: true,
      alertOnExit: true,
      schedule: null,
      enabled: true,
    },
  ];
}

// ---------------------------------------------------------------- contacts

export function buildContacts(): Contact[] {
  const nathan: Omit<Contact, 'id' | 'watchId'>[] = [
    { name: 'Maman', phoneMasked: PHONES.mom, canCall: true, sosOrder: 1 },
    { name: 'Papa', phoneMasked: PHONES.dad, canCall: true, sosOrder: 2 },
    { name: 'Tante Mireille', phoneMasked: PHONES.aunt, canCall: true, sosOrder: 3 },
    { name: 'Grand-mère', phoneMasked: PHONES.grandma, canCall: true, sosOrder: null },
    { name: 'Oncle Paul', phoneMasked: PHONES.uncle, canCall: true, sosOrder: null },
    { name: 'Secrétariat école', phoneMasked: PHONES.school, canCall: true, sosOrder: null },
    { name: 'Voisine', phoneMasked: PHONES.neighbour, canCall: false, sosOrder: null },
  ];
  const grace: Omit<Contact, 'id' | 'watchId'>[] = nathan.slice(0, 4);
  return [
    ...nathan.map((contact, index) => ({ ...contact, id: `contact-nathan-${index + 1}`, watchId: NATHAN_WATCH_ID })),
    ...grace.map((contact, index) => ({ ...contact, id: `contact-grace-${index + 1}`, watchId: GRACE_WATCH_ID })),
  ];
}

// ---------------------------------------------------------------- messages

export function buildMessages(now: Date): Message[] {
  return [
    {
      id: 'msg-1',
      watchId: NATHAN_WATCH_ID,
      kind: 'voice',
      durationS: 12,
      from: 'child',
      authorId: null,
      authorName: 'Nathan',
      sentAt: iso(latestAt(12, 31, now)),
      status: 'listened',
    },
    {
      id: 'msg-2',
      watchId: NATHAN_WATCH_ID,
      kind: 'text',
      text: 'Je viens te chercher à 17 h',
      from: 'adult',
      authorId: MEMBER_MOM_ID,
      authorName: 'Maman',
      sentAt: iso(latestAt(12, 33, now)),
      status: 'read',
    },
    {
      id: 'msg-3',
      watchId: NATHAN_WATCH_ID,
      kind: 'text',
      text: 'Bravo pour ta dictée !',
      from: 'adult',
      authorId: MEMBER_DAD_ID,
      authorName: 'Papa',
      sentAt: iso(latestAt(14, 10, now)),
      status: 'delivered',
    },
    {
      id: 'msg-4',
      watchId: NATHAN_WATCH_ID,
      kind: 'voice',
      durationS: 9,
      from: 'child',
      authorId: null,
      authorName: 'Nathan',
      sentAt: iso(latestAt(16, 5, now)),
      status: 'delivered',
    },
  ];
}

// ---------------------------------------------------------------- alerts

/** Today's and yesterday's alerts shared by every non-empty scenario. */
export function buildBaseAlerts(now: Date): Alert[] {
  return [
    {
      id: 'alert-nathan-left-home',
      watchId: NATHAN_WATCH_ID,
      type: 'geofence_exit',
      createdAt: iso(schoolTripDeparture(now)),
      read: true,
      handledBy: null,
      details: { geofenceId: 'zone-nathan-home', geofenceName: 'Maison' },
    },
    {
      id: 'alert-nathan-at-school',
      watchId: NATHAN_WATCH_ID,
      type: 'geofence_enter',
      createdAt: iso(latestAt(7, 42, now)),
      read: true,
      handledBy: null,
      details: { geofenceId: 'zone-nathan-school', geofenceName: 'École' },
    },
    {
      id: 'alert-nathan-voice',
      watchId: NATHAN_WATCH_ID,
      type: 'message',
      createdAt: iso(latestAt(16, 5, now)),
      read: false,
      handledBy: null,
      details: { messageId: 'msg-4', kind: 'voice' },
    },
    {
      id: 'alert-nathan-battery-yesterday',
      watchId: NATHAN_WATCH_ID,
      type: 'low_battery',
      createdAt: iso(daysBefore(latestAt(17, 5, now), 1)),
      read: true,
      handledBy: null,
      details: { batteryLevel: 18 },
    },
  ];
}

// ---------------------------------------------------------------- privacy log

/** Who looked at a child's position (privacy screen). */
export function buildLocationViews(now: Date): LocationView[] {
  return [
    { id: 'view-1', memberId: MEMBER_DAD_ID, memberName: 'Papa', childName: 'Nathan', viewedAt: iso(minutesBefore(25, now)) },
    { id: 'view-2', memberId: MEMBER_MOM_ID, memberName: 'Maman', childName: 'Nathan', viewedAt: iso(minutesBefore(70, now)) },
    { id: 'view-3', memberId: MEMBER_AUNT_ID, memberName: 'Tante Mireille', childName: 'Grâce', viewedAt: iso(latestAt(18, 5, minutesBefore(24 * 60, now))) },
  ];
}

// ---------------------------------------------------------------- invitations

/** Token of the sample invitation (developer menu: lewoo://invitation/demo-invitation). */
export const DEMO_INVITATION_TOKEN = 'demo-invitation';

export function buildInvitations(): Invitation[] {
  return [{ token: DEMO_INVITATION_TOKEN, inviterName: 'Aïcha', childNames: ['Nathan'], role: 'parent', status: 'pending' }];
}
