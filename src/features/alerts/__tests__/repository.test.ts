import { describe, expect, it } from '@jest/globals';

import { MEMBER_MOM_ID, NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';

import { alertsRepository } from '../repository';

describe('alerts repository', () => {
  it("normal: today's and yesterday's alerts, newest first, no SOS", async () => {
    setMockScenario('normal');
    const alerts = await alertsRepository.getAlerts();

    expect(alerts.length).toBeGreaterThanOrEqual(4);
    const times = alerts.map((alert) => Date.parse(alert.createdAt));
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(alerts.some((alert) => alert.type === 'sos')).toBe(false);
  });

  it('sos: an unhandled SOS from Nathan, GPS 12 m', async () => {
    setMockScenario('sos');
    const [sos] = await alertsRepository.getAlerts({ types: ['sos'] });

    expect(sos).toMatchObject({ watchId: NATHAN_WATCH_ID, handledBy: null, read: false });
    expect(sos.type === 'sos' && sos.details.position.accuracyM).toBe(12);
  });

  it('"I\'m on it" records who handles the SOS', async () => {
    setMockScenario('sos');
    const [sos] = await alertsRepository.getAlerts({ types: ['sos'] });
    await expect(alertsRepository.handleAlert(sos.id)).resolves.toMatchObject({
      handledBy: MEMBER_MOM_ID,
      read: true,
    });
  });

  it('marks everything read', async () => {
    setMockScenario('offline');
    await alertsRepository.markAllAlertsRead();
    const alerts = await alertsRepository.getAlerts();
    expect(alerts.every((alert) => alert.read)).toBe(true);
  });

  it('error: fails with a network error', async () => {
    setMockScenario('error');
    await expect(alertsRepository.getAlerts()).rejects.toMatchObject({ code: 'network' });
  });
});
