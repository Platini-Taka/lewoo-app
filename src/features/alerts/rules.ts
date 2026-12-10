import { isSameLocalDay } from '@/shared/lib/dates';

import type { Alert, AlertType } from './types';

export const NOTIFICATION_FILTERS = ['all', 'sos', 'zones', 'battery', 'messages'] as const;
export type NotificationFilter = (typeof NOTIFICATION_FILTERS)[number];

const FILTER_TYPES: Record<Exclude<NotificationFilter, 'all'>, readonly AlertType[]> = {
  sos: ['sos'],
  zones: ['geofence_enter', 'geofence_exit'],
  battery: ['low_battery'],
  messages: ['message'],
};

export function matchesFilter(alert: Alert, filter: NotificationFilter): boolean {
  return filter === 'all' || FILTER_TYPES[filter].includes(alert.type);
}

export type DayGroup = 'today' | 'yesterday' | 'earlier';

/** Alerts (newest first) grouped by day, empty groups removed. */
export function groupByDay(alerts: readonly Alert[], now: Date = new Date()): { day: DayGroup; alerts: Alert[] }[] {
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const groups: Record<DayGroup, Alert[]> = { today: [], yesterday: [], earlier: [] };
  for (const alert of alerts) {
    const date = new Date(alert.createdAt);
    const day: DayGroup = isSameLocalDay(date, now) ? 'today' : isSameLocalDay(date, yesterday) ? 'yesterday' : 'earlier';
    groups[day].push(alert);
  }
  return (['today', 'yesterday', 'earlier'] as const)
    .map((day) => ({ day, alerts: groups[day] }))
    .filter((group) => group.alerts.length > 0);
}

// ---------------------------------------------------------------- offline watch

/** Below this level at the last connection, an empty battery is the most likely cause. */
export const VERY_LOW_BATTERY = 10;

export type OfflineCauseKind = 'battery' | 'data' | 'night_mode';
/** high: most likely; possible: cannot be checked from here; ruled_out: not the cause. */
export type OfflineLikelihood = 'high' | 'possible' | 'ruled_out';

export interface OfflineCause {
  kind: OfflineCauseKind;
  likelihood: OfflineLikelihood;
}

interface OfflineWatchFacts {
  battery: number;
  lastSeenAt: string;
  nightMode: { enabled: boolean; from: string; to: string };
}

function minutesOfDay(hhmm: string): number {
  const [hours = 0, minutes = 0] = hhmm.split(':').map(Number);
  return hours * 60 + minutes;
}

/** True if the local time of `iso` falls in [from, to), ranges may cross midnight (21:00 → 06:30). */
export function isWithinTimeRange(iso: string, from: string, to: string): boolean {
  const date = new Date(iso);
  const now = date.getHours() * 60 + date.getMinutes();
  const start = minutesOfDay(from);
  const end = minutesOfDay(to);
  return start <= end ? now >= start && now < end : now >= start || now < end;
}

const ORDER: Record<OfflineLikelihood, number> = { high: 0, possible: 1, ruled_out: 2 };

/** Probable causes, most likely first. */
export function offlineCauses(watch: OfflineWatchFacts): OfflineCause[] {
  const nightActive =
    watch.nightMode.enabled && isWithinTimeRange(watch.lastSeenAt, watch.nightMode.from, watch.nightMode.to);
  const causes: OfflineCause[] = [
    { kind: 'battery', likelihood: watch.battery < VERY_LOW_BATTERY ? 'high' : 'possible' },
    { kind: 'data', likelihood: 'possible' },
    { kind: 'night_mode', likelihood: nightActive ? 'high' : 'ruled_out' },
  ];
  return causes.sort((a, b) => ORDER[a.likelihood] - ORDER[b.likelihood]);
}
