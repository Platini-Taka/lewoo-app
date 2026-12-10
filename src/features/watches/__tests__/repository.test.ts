import { describe, expect, it } from '@jest/globals';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';

import { DEFAULT_WATCH_CAPABILITIES, SENSOR_WATCH_HEALTH_METRICS } from '../capabilities';
import { watchesRepository } from '../repository';

describe('watches repository', () => {
  it('normal: returns both watches with their capabilities (mockups)', async () => {
    setMockScenario('normal');
    const [nathan, grace] = await watchesRepository.getWatches();

    expect([nathan?.childName, grace?.childName]).toEqual(['Nathan', 'Grâce']);
    expect(nathan).toMatchObject({ online: true, battery: 76 });
    expect(grace).toMatchObject({ online: false, battery: 8 });
    // Nathan: demo watch with health sensors. Grâce: the current model, steps and sleep only.
    expect(nathan?.capabilities).toEqual({ ...DEFAULT_WATCH_CAPABILITIES, healthMetrics: SENSOR_WATCH_HEALTH_METRICS });
    expect(grace?.capabilities).toEqual(DEFAULT_WATCH_CAPABILITIES);
    expect(DEFAULT_WATCH_CAPABILITIES.healthMetrics).toEqual(['activity', 'sleep']);
    expect(DEFAULT_WATCH_CAPABILITIES).toMatchObject({
      maxContacts: 15,
      maxSosNumbers: 3,
      maxGeofences: 3,
      minGeofenceRadiusM: 200,
      voiceMaxSeconds: 15,
      textMaxChars: 30,
      maxAlarms: 3,
    });
  });

  it('error: every call fails with a network error', async () => {
    setMockScenario('error');
    await expect(watchesRepository.getWatches()).rejects.toMatchObject({ code: 'network' });
    await expect(watchesRepository.getWatch(NATHAN_WATCH_ID)).rejects.toMatchObject({ code: 'network' });
  });

  it('empty: no watch linked', async () => {
    setMockScenario('empty');
    await expect(watchesRepository.getWatches()).resolves.toEqual([]);
  });

  it('refuses more alarms than the watch supports (3)', async () => {
    setMockScenario('normal');
    const alarm = (id: string) => ({ id, time: '06:30', days: [1], enabled: true });
    await expect(
      watchesRepository.updateSettings(NATHAN_WATCH_ID, { alarms: [alarm('a'), alarm('b'), alarm('c')] }),
    ).resolves.toBeDefined();
    await expect(
      watchesRepository.updateSettings(NATHAN_WATCH_ID, {
        alarms: [alarm('a'), alarm('b'), alarm('c'), alarm('d')],
      }),
    ).rejects.toMatchObject({ code: 'limit_reached' });
  });

  it('keeps setting changes until the scenario changes', async () => {
    setMockScenario('normal');
    await watchesRepository.updateSettings(NATHAN_WATCH_ID, { locationIntervalMin: 1 });
    const watch = await watchesRepository.getWatch(NATHAN_WATCH_ID);
    expect(watch.settings.locationIntervalMin).toBe(1);
  });

  it('offline: remote commands are refused', async () => {
    setMockScenario('offline');
    await expect(watchesRepository.sendCommand(GRACE_WATCH_ID, 'ring')).rejects.toMatchObject({
      code: 'watch_offline',
    });
    await expect(watchesRepository.sendCommand(NATHAN_WATCH_ID, 'ring')).resolves.toHaveProperty('acceptedAt');
  });

  it('unknown watch: not_found', async () => {
    setMockScenario('normal');
    await expect(watchesRepository.getWatch('nope')).rejects.toMatchObject({ code: 'not_found' });
  });
});
