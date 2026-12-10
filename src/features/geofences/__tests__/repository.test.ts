import { describe, expect, it } from '@jest/globals';

import { NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';

import { geofencesRepository } from '../repository';

const zone = (name: string, radiusM = 250) => ({
  watchId: NATHAN_WATCH_ID,
  name,
  center: { lat: 4.04, lng: 9.7 },
  radiusM,
  alertOnEnter: true,
  alertOnExit: false,
  schedule: null,
  enabled: true,
});

describe('geofences repository', () => {
  it('normal: Maison 250 m and École 300 m', async () => {
    setMockScenario('normal');
    const zones = await geofencesRepository.getGeofences(NATHAN_WATCH_ID);
    expect(zones.map((item) => [item.name, item.radiusM])).toEqual([
      ['Maison', 250],
      ['École', 300],
    ]);
  });

  it('error: fails with a network error', async () => {
    setMockScenario('error');
    await expect(geofencesRepository.getGeofences(NATHAN_WATCH_ID)).rejects.toMatchObject({ code: 'network' });
  });

  it('accepts a 3rd zone and refuses a 4th', async () => {
    setMockScenario('normal');
    await expect(geofencesRepository.createGeofence(zone('Stade'))).resolves.toMatchObject({ name: 'Stade' });
    await expect(geofencesRepository.createGeofence(zone('Marché'))).rejects.toMatchObject({
      code: 'limit_reached',
    });
  });

  it('refuses a radius under 200 m', async () => {
    setMockScenario('normal');
    await expect(geofencesRepository.createGeofence(zone('Stade', 150))).rejects.toMatchObject({
      code: 'invalid_input',
    });
  });
});
