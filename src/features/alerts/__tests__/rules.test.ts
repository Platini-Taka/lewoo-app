import { describe, expect, it } from '@jest/globals';

import { groupByDay, isWithinTimeRange, matchesFilter, offlineCauses } from '../rules';
import type { Alert } from '../types';

function alertAt(id: string, createdAt: Date, type: Alert['type'] = 'low_battery'): Alert {
  const base = { id, watchId: 'w', createdAt: createdAt.toISOString(), read: false, handledBy: null };
  return type === 'message'
    ? { ...base, type, details: { messageId: 'm', kind: 'voice' } }
    : { ...base, type: 'low_battery', details: { batteryLevel: 10 } };
}

describe('notifications', () => {
  const now = new Date(2026, 11, 10, 16, 0);

  it('groups by today / yesterday / earlier, dropping empty groups', () => {
    const groups = groupByDay(
      [
        alertAt('a', new Date(2026, 11, 10, 9, 0)),
        alertAt('b', new Date(2026, 11, 9, 18, 20)),
        alertAt('c', new Date(2026, 11, 2, 8, 0)),
      ],
      now,
    );
    expect(groups.map((group) => [group.day, group.alerts.map((alert) => alert.id)])).toEqual([
      ['today', ['a']],
      ['yesterday', ['b']],
      ['earlier', ['c']],
    ]);
    expect(groupByDay([alertAt('a', now)], now).map((group) => group.day)).toEqual(['today']);
  });

  it('filters by kind', () => {
    const message = alertAt('m', now, 'message');
    expect(matchesFilter(message, 'all')).toBe(true);
    expect(matchesFilter(message, 'messages')).toBe(true);
    expect(matchesFilter(message, 'sos')).toBe(false);
  });
});

describe('offline causes', () => {
  const at = (hours: number, minutes: number) => new Date(2026, 11, 10, hours, minutes).toISOString();
  const nightMode = { enabled: true, from: '21:00', to: '06:30' };

  it('handles time ranges across midnight', () => {
    expect(isWithinTimeRange(at(23, 0), '21:00', '06:30')).toBe(true);
    expect(isWithinTimeRange(at(5, 0), '21:00', '06:30')).toBe(true);
    expect(isWithinTimeRange(at(14, 12), '21:00', '06:30')).toBe(false);
    expect(isWithinTimeRange(at(14, 12), '12:00', '15:00')).toBe(true);
  });

  it('battery under 10 % comes first; night mode off at that time is ruled out', () => {
    expect(offlineCauses({ battery: 8, lastSeenAt: at(14, 12), nightMode })).toEqual([
      { kind: 'battery', likelihood: 'high' },
      { kind: 'data', likelihood: 'possible' },
      { kind: 'night_mode', likelihood: 'ruled_out' },
    ]);
  });

  it('night mode active at the last contact comes first', () => {
    const causes = offlineCauses({ battery: 60, lastSeenAt: at(22, 30), nightMode });
    expect(causes[0]).toEqual({ kind: 'night_mode', likelihood: 'high' });
    expect(causes.find((cause) => cause.kind === 'battery')?.likelihood).toBe('possible');
  });
});
