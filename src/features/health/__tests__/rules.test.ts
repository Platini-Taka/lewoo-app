import { describe, expect, it } from '@jest/globals';

import { buildSnapshot, goalPercent, heroKind, metricStatus } from '../rules';
import type { HealthReadings } from '../types';

const RANGE: [number, number] = [82, 95];

describe('metricStatus (only against the usual range)', () => {
  it('inside the range: usual', () => {
    expect(metricStatus(88, RANGE, true)).toEqual({ status: 'usual', direction: null });
  });

  it('exactly on a bound of the range: usual (bounds included)', () => {
    expect(metricStatus(82, RANGE, true)).toEqual({ status: 'usual', direction: null });
    expect(metricStatus(95, RANGE, true)).toEqual({ status: 'usual', direction: null });
  });

  it('outside the range: watch, below or above', () => {
    expect(metricStatus(81, RANGE, true)).toEqual({ status: 'watch', direction: 'below' });
    expect(metricStatus(96, RANGE, true)).toEqual({ status: 'watch', direction: 'above' });
  });

  it('not measured by the watch, or no value: unmeasured', () => {
    expect(metricStatus(88, RANGE, false)).toEqual({ status: 'unmeasured', direction: null });
    expect(metricStatus(null, RANGE, true)).toEqual({ status: 'unmeasured', direction: null });
  });

  it('no usual range yet: usual (nothing to compare with)', () => {
    expect(metricStatus(6240, undefined, true)).toEqual({ status: 'usual', direction: null });
  });
});

describe('heroKind and goalPercent', () => {
  it('hero is the heart when the watch measures it, otherwise activity', () => {
    expect(heroKind(['heart', 'oxygen', 'temperature', 'sleep', 'activity'])).toBe('heart');
    expect(heroKind(['activity', 'sleep'])).toBe('activity');
  });

  it('goal percent is rounded, null without a goal or a value', () => {
    expect(goalPercent(4310, 8000)).toBe(54);
    expect(goalPercent(6240, 8000)).toBe(78);
    expect(goalPercent(null, 8000)).toBeNull();
    expect(goalPercent(100, undefined)).toBeNull();
  });
});

describe('buildSnapshot', () => {
  it('a reading the watch cannot measure is unmeasured and keeps no value', () => {
    const record: HealthReadings = {
      watchId: 'w1',
      isDemo: true,
      hero: { title: { key: 'health.hero.heartUsual' }, text: { key: 'health.hero.heartUsual' } },
      readings: { heart: { value: 88, unit: 'bpm', usualRange: RANGE } },
    };
    const snapshot = buildSnapshot(record, ['activity', 'sleep']);
    expect(snapshot.metrics.heart).toEqual({ key: 'heart', value: null, unit: 'bpm', status: 'unmeasured', direction: null });
    expect(snapshot.hero.kind).toBe('activity');
  });
});
