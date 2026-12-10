import { describe, expect, it } from '@jest/globals';

import { lastDays, localDayKey } from '../dates';

describe('dates', () => {
  it('localDayKey uses the local calendar day', () => {
    expect(localDayKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });

  it('lastDays: oldest first, today last, across a month boundary', () => {
    const days = lastDays(5, new Date(2026, 2, 2, 8, 0));
    expect(days.map(localDayKey)).toEqual(['2026-02-26', '2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02']);
  });
});
