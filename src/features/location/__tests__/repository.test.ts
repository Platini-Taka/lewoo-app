import { describe, expect, it } from '@jest/globals';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { pathLengthMeters } from '@/shared/lib/distances';

import { locationRepository } from '../repository';

describe('location repository', () => {
  it('normal: Nathan at school, GPS 8 m', async () => {
    setMockScenario('normal');
    const position = await locationRepository.getLastPosition(NATHAN_WATCH_ID);
    expect(position).toMatchObject({ source: 'gps', accuracyM: 8, placeLabel: 'Bonapriso, Douala' });
  });

  it("trip: 27 positions from 6:58 to 7:42, one antenna fix at 400 m", async () => {
    setMockScenario('normal');
    const trip = await locationRepository.getTrip(NATHAN_WATCH_ID);
    if (!trip) throw new Error('Expected a trip');

    expect(trip.positions).toHaveLength(27);
    expect(trip.durationMin).toBe(44);
    const first = new Date(trip.positions[0].recordedAt);
    const last = new Date(trip.positions[26].recordedAt);
    expect([first.getHours(), first.getMinutes()]).toEqual([6, 58]);
    expect([last.getHours(), last.getMinutes()]).toEqual([7, 42]);

    const antenna = trip.positions.filter((position) => position.source === 'lbs');
    expect(antenna).toHaveLength(1);
    expect(antenna[0].accuracyM).toBe(400);
  });

  it('trip distance ignores the imprecise antenna fix', async () => {
    setMockScenario('normal');
    const trip = await locationRepository.getTrip(NATHAN_WATCH_ID);
    if (!trip) throw new Error('Expected a trip');
    const everything = pathLengthMeters(trip.positions);
    expect(trip.distanceM).toBeGreaterThan(2500);
    expect(trip.distanceM).toBeLessThan(everything);
  });

  it('no trip for Grâce today', async () => {
    setMockScenario('normal');
    await expect(locationRepository.getTrip(GRACE_WATCH_ID)).resolves.toBeNull();
  });

  it('error: fails with a network error', async () => {
    setMockScenario('error');
    await expect(locationRepository.getLastPosition(NATHAN_WATCH_ID)).rejects.toMatchObject({ code: 'network' });
  });
});
