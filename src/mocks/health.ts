import type { HealthAlertSettings, HealthConsent, HealthDataPolicy } from '@/features/health';
import type { HealthReadings } from '@/features/health/types';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from './family';
import { daysBefore, iso, latestAt, minutesBefore } from './time';

/** Both parents answered "Activate" when they set up the watches. */
export function buildHealthConsents(now: Date): HealthConsent[] {
  return [
    { watchId: NATHAN_WATCH_ID, granted: true, decidedAt: iso(daysBefore(now, 30)) },
    { watchId: GRACE_WATCH_ID, granted: true, decidedAt: iso(daysBefore(now, 30)) },
  ];
}

/** Health alerts as the app creates them: all off, no threshold, notification chosen. */
export function buildDefaultHealthAlertSettings(watchId: string): HealthAlertSettings {
  return {
    watchId,
    rules: {
      heartHigh: { enabled: false, threshold: null },
      temperatureHigh: { enabled: false, threshold: null },
      oxygenLow: { enabled: false, threshold: null },
    },
    channels: { notification: true, sms: false },
  };
}

export const HEALTH_DATA_POLICY: HealthDataPolicy = { retentionDays: 90 };

// ---------------------------------------------------------------- measures (mockups, "Santé" page)

/** Chart points from "HH:MM" labels and values. */
function points(times: readonly string[], values: readonly number[]) {
  return values.map((value, index) => ({ label: { time: times[index] ?? '00:00' }, value }));
}

const HEART_TIMES = ['06:00', '06:50', '07:40', '08:30', '09:20', '10:10', '11:00', '11:45', '12:30', '13:20', '14:10', '15:00', '15:50', '16:40'];
const OXYGEN_TIMES = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
const TEMPERATURE_TIMES = ['06:00', '07:10', '08:20', '09:30', '10:40', '11:50', '13:00', '14:10', '15:20', '16:30'];
const GRACE_STEP_HOURS = ['03:00', '04:00', '05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00'];
/** Usual sleep of both children: 8 h 30 to 9 h 30, in minutes. Rail from 5 h 45 to 11 h 15. */
const SLEEP_RANGE: [number, number] = [510, 570];
const SLEEP_SCALE: [number, number] = [345, 675];
const STEP_GOAL = 8000;

/** Nathan: demo watch with every sensor. Values of the mockups. */
export function buildNathanHealth(now: Date): HealthReadings {
  return {
    watchId: NATHAN_WATCH_ID,
    isDemo: true,
    hero: {
      title: { key: 'health.hero.heartUsual' },
      text: { key: 'health.hero.heartPeak', params: { peak: 118, time: { time: '12:30' }, min: 82, max: 95 } },
    },
    readings: {
      heart: {
        value: 88,
        unit: 'bpm',
        subtitle: 'lastMeasure',
        usualRange: [82, 95],
        series: points(HEART_TIMES, [74, 72, 76, 90, 104, 96, 88, 92, 118, 101, 90, 86, 94, 88]),
        measuredAt: iso(latestAt(16, 40, now)),
        reliability: 'good',
        stats: [
          { value: { kind: 'measure', value: 76, unit: 'bpm' }, label: { key: 'health.stats.heart.resting' } },
          { value: { kind: 'measure', value: 118, unit: 'bpm' }, label: { key: 'health.stats.heart.highestRecess' } },
          { value: { kind: 'measure', value: 71, unit: 'bpm' }, label: { key: 'health.stats.heart.lowestNight' } },
        ],
        highlight: { key: 'health.highlight.heartPeak', params: { peak: 118, time: { time: '12:30' } } },
        about: { key: 'health.about.heart' },
      },
      oxygen: {
        value: 98,
        unit: 'percent',
        subtitle: 'spo2',
        usualRange: [96, 99],
        scale: [92, 100],
        series: points(OXYGEN_TIMES, [98, 97, 98, 98, 97, 98, 99, 98, 97, 98]),
        measuredAt: iso(latestAt(16, 0, now)),
        reliability: 'good',
        stats: [
          { value: { kind: 'measure', value: 98, unit: 'percent' }, label: { key: 'health.stats.oxygen.average' } },
          { value: { kind: 'measure', value: 97, unit: 'percent' }, label: { key: 'health.stats.oxygen.lowest' } },
          { value: { kind: 'measure', value: 10, unit: null }, label: { key: 'health.stats.oxygen.count' } },
        ],
        highlight: { key: 'health.highlight.oxygenAllInRange', params: { count: 10 } },
        about: { key: 'health.about.oxygen' },
      },
      temperature: {
        value: 36.7,
        unit: 'celsius',
        subtitle: 'wrist',
        usualRange: [36.3, 37.0],
        scale: [35.6, 37.8],
        series: points(TEMPERATURE_TIMES, [36.4, 36.5, 36.5, 36.7, 36.9, 36.8, 36.6, 36.7, 36.8, 36.7]),
        measuredAt: iso(latestAt(16, 30, now)),
        reliability: 'medium',
        stats: [
          { value: { kind: 'measure', value: 36.6, unit: 'celsius' }, label: { key: 'health.stats.temperature.average' } },
          { value: { kind: 'measure', value: 36.9, unit: 'celsius' }, label: { key: 'health.stats.temperature.highest' } },
          { value: { kind: 'duration', minutes: 20 }, label: { key: 'health.stats.temperature.interval' } },
        ],
        highlight: { key: 'health.highlight.temperatureRecessSun', params: { time: { time: '13:00' } } },
        about: { key: 'health.about.temperature' },
      },
      sleep: {
        value: 550,
        unit: 'minutes',
        subtitle: 'lastNight',
        usualRange: SLEEP_RANGE,
        scale: SLEEP_SCALE,
        // Last 7 nights, Monday to Sunday (8.7 h … 9.17 h).
        series: [522, 546, 534, 558, 492, 576, 550].map((value, index) => ({ label: { weekday: index + 1 }, value })),
        measuredAt: iso(latestAt(6, 0, now)),
        window: { from: '20:50', to: '06:00' },
        stats: [
          { value: { kind: 'duration', minutes: 540 }, label: { key: 'health.stats.sleep.average' } },
          { value: { kind: 'time', time: '20:55' }, label: { key: 'health.stats.sleep.bedtime' } },
          { value: { kind: 'measure', value: 1.2, unit: null }, label: { key: 'health.stats.sleep.wakeups' } },
        ],
        highlight: { key: 'health.highlight.sleepEarlier', params: { minutes: { minutes: 25 } } },
        about: { key: 'health.about.sleep' },
      },
      activity: {
        value: 6240,
        unit: 'steps',
        subtitle: 'today',
        goal: STEP_GOAL,
        measuredAt: iso(minutesBefore(2, now)),
        about: { key: 'health.about.activity' },
      },
    },
  };
}

/** Grâce: the current watch, steps and sleep only. Data stops at 14:10 (watch offline). */
export function buildGraceHealth(now: Date): HealthReadings {
  return {
    watchId: GRACE_WATCH_ID,
    isDemo: true,
    hero: {
      title: { key: 'health.hero.activityGoal', params: { percent: 54 } },
      text: { key: 'health.hero.activityStale', params: { time: { time: '14:10' } } },
    },
    readings: {
      activity: {
        value: 4310,
        unit: 'steps',
        subtitle: 'today',
        goal: STEP_GOAL,
        series: points(GRACE_STEP_HOURS, [0, 0, 120, 640, 310, 220, 900, 410, 180, 760, 520, 260]),
        measuredAt: iso(latestAt(14, 10, now)),
        about: { key: 'health.about.activity' },
      },
      sleep: {
        value: 465,
        unit: 'minutes',
        subtitle: 'lastNight',
        usualRange: SLEEP_RANGE,
        scale: SLEEP_SCALE,
        measuredAt: iso(latestAt(6, 30, now)),
        about: { key: 'health.about.sleep' },
      },
    },
  };
}
