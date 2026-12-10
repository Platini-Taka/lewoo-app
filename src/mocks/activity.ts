import type { WatchActivity } from '@/features/watches';
import { localDayKey } from '@/shared/lib/dates';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from './family';
import { daysBefore, iso, latestAt } from './time';

const STEP_GOAL = 8000;

function week(now: Date, steps: readonly number[]): WatchActivity['week'] {
  return steps.map((value, index) => ({ day: localDayKey(daysBefore(now, steps.length - 1 - index)), steps: value }));
}

/** Last night: bedtime the evening before the most recent wake-up. */
function night(now: Date, bed: [number, number], wake: [number, number]): NonNullable<WatchActivity['sleep']> {
  const wakeUp = latestAt(wake[0], wake[1], now);
  const bedtime = new Date(wakeUp);
  bedtime.setDate(bedtime.getDate() - 1);
  bedtime.setHours(bed[0], bed[1], 0, 0);
  return { bedtimeAt: iso(bedtime), wakeUpAt: iso(wakeUp) };
}

/** Nathan: 6 240 steps of 8 000 (78 %), 4.1 km, 52 min of exercise, slept 20:50 → 6:00. */
export function buildActivities(now: Date): WatchActivity[] {
  return [
    {
      watchId: NATHAN_WATCH_ID,
      day: localDayKey(now),
      steps: 6240,
      stepGoal: STEP_GOAL,
      distanceM: 4100,
      exerciseMin: 52,
      week: week(now, [7120, 5480, 6900, 8350, 4210, 9050, 6240]),
      sleep: night(now, [20, 50], [6, 0]),
    },
    {
      watchId: GRACE_WATCH_ID,
      day: localDayKey(now),
      steps: 3150,
      stepGoal: STEP_GOAL,
      distanceM: 2000,
      exerciseMin: 21,
      week: week(now, [4020, 3610, 5100, 2890, 4470, 3980, 3150]),
      sleep: night(now, [20, 15], [6, 15]),
    },
  ];
}
