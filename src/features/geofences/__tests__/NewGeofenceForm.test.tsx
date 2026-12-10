import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { NewGeofenceForm } from '../components/NewGeofenceForm';
import { geofencesRepository } from '../repository';

describe('NewGeofenceForm', () => {
  it('a suggestion fills the name and the zone is saved at the minimum radius or more', async () => {
    setMockScenario('normal');
    const onSaved = jest.fn();
    await renderWithProviders(
      <NewGeofenceForm watchId={NATHAN_WATCH_ID} initialCenter={undefined} onBack={jest.fn()} onSaved={onSaved} />,
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'Grand-mère' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Enregistrer la zone' }));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());

    const zones = await geofencesRepository.getGeofences(NATHAN_WATCH_ID);
    const created = zones.find((zone) => zone.name === 'Grand-mère');
    expect(created?.radiusM).toBeGreaterThanOrEqual(200);
  });

  it('at the watch limit, saving is blocked with an explanation', async () => {
    setMockScenario('normal');
    await geofencesRepository.createGeofence({
      watchId: NATHAN_WATCH_ID,
      name: 'Stade',
      center: { lat: 4.04, lng: 9.7 },
      radiusM: 250,
      alertOnEnter: true,
      alertOnExit: true,
      schedule: null,
      enabled: true,
    });
    await renderWithProviders(
      <NewGeofenceForm watchId={NATHAN_WATCH_ID} initialCenter={undefined} onBack={jest.fn()} onSaved={jest.fn()} />,
    );
    expect(await screen.findByText(/Nathan a déjà 3 zones sur 3/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Enregistrer la zone' })).toBeDisabled();
  });
});
