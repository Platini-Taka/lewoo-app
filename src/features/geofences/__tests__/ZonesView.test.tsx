import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { ZonesView } from '../components/ZonesView';

describe('ZonesView', () => {
  it('zones with radius, schedule and an alert switch', async () => {
    setMockScenario('normal');
    const onNewGeofence = jest.fn();
    await renderWithProviders(<ZonesView onNewGeofence={onNewGeofence} onAddWatch={jest.fn()} />);
    expect(await screen.findByText('Rayon 250 m · entrée et sortie')).toBeTruthy();
    expect(screen.getByText('Rayon 300 m · Lun.–ven., 7 h–17 h')).toBeTruthy();
    expect(screen.getByText('Chaque alerte de zone est confirmée sur deux positions pour éviter les fausses alertes.')).toBeTruthy();

    const toggle = screen.getByRole('switch', { name: 'Alertes de la zone Maison' });
    await fireEvent(toggle, 'valueChange', false);
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Alertes de la zone Maison' })).not.toBeChecked());

    await fireEvent.press(screen.getByRole('button', { name: 'Nouvelle zone' }));
    expect(onNewGeofence).toHaveBeenCalledWith('watch-nathan');
  });

  it('empty: no watch linked yet', async () => {
    setMockScenario('empty');
    const onAddWatch = jest.fn();
    await renderWithProviders(<ZonesView onNewGeofence={jest.fn()} onAddWatch={onAddWatch} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter une montre' }));
    expect(onAddWatch).toHaveBeenCalled();
  });
});
