import { describe, expect, it } from '@jest/globals';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';

import { healthRepository } from '../repository';

describe('health repository (mock): snapshot', () => {
  it('Nathan: every measure in his usual range, heart hero, values of the brief', async () => {
    setMockScenario('normal');
    const snapshot = await healthRepository.getSnapshot(NATHAN_WATCH_ID);

    expect(snapshot?.isDemo).toBe(true);
    expect(snapshot?.hero.kind).toBe('heart');
    const m = snapshot!.metrics;
    expect([m.heart.value, m.oxygen.value, m.temperature.value, m.activity.value, m.sleep.value]).toEqual([
      88, 98, 36.7, 6240, 550,
    ]);
    for (const metric of Object.values(m)) expect(metric.status).toBe('usual');
    expect(m.heart).toMatchObject({ usualRange: [82, 95], reliability: 'good' });
    expect(m.heart.series).toHaveLength(14);
    expect(m.temperature.reliability).toBe('medium');
    expect(m.oxygen.highlight).toEqual({ key: 'health.highlight.oxygenAllInRange', params: { count: 10 } });
    expect(m.sleep.window).toEqual({ from: '20:50', to: '06:00' });
    expect(m.activity.goal).toBe(8000);
  });

  it('Grâce: steps and sleep only, short night to watch, activity hero', async () => {
    setMockScenario('normal');
    const snapshot = await healthRepository.getSnapshot(GRACE_WATCH_ID);

    expect(snapshot?.hero.kind).toBe('activity');
    expect(snapshot?.hero.title).toEqual({ key: 'health.hero.activityGoal', params: { percent: 54 } });
    const m = snapshot!.metrics;
    for (const metric of [m.heart, m.oxygen, m.temperature]) {
      expect(metric).toMatchObject({ status: 'unmeasured', value: null });
    }
    expect(m.sleep).toMatchObject({ value: 465, status: 'watch', direction: 'below' });
    expect(m.activity).toMatchObject({ value: 4310, status: 'usual', goal: 8000 });
    expect(m.activity.series).toHaveLength(12);
  });

  it('no snapshot without consent', async () => {
    setMockScenario('normal');
    await healthRepository.setConsent(NATHAN_WATCH_ID, false);
    await expect(healthRepository.getSnapshot(NATHAN_WATCH_ID)).resolves.toBeNull();
  });
});
