import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { ZonesAlertsView } from '../components/ZonesAlertsView';

const props = { onNewGeofence: jest.fn(), onOpenSos: jest.fn(), onAddWatch: jest.fn() };

describe('ZonesAlertsView', () => {
  it('zones with radius, schedule and an alert switch', async () => {
    setMockScenario('normal');
    await renderWithProviders(<ZonesAlertsView {...props} />);
    expect(await screen.findByText('Rayon 250 m · entrée et sortie')).toBeTruthy();
    expect(screen.getByText('Rayon 300 m · Lun.–ven., 7 h–17 h')).toBeTruthy();
    expect(screen.getByText('Chaque alerte de zone est confirmée sur deux positions pour éviter les fausses alertes.')).toBeTruthy();

    const toggle = screen.getByRole('switch', { name: 'Alertes de la zone Maison' });
    await fireEvent(toggle, 'valueChange', false);
    await waitFor(() => expect(screen.getByRole('switch', { name: 'Alertes de la zone Maison' })).not.toBeChecked());

    await fireEvent.press(screen.getByRole('button', { name: 'Nouvelle zone' }));
    expect(props.onNewGeofence).toHaveBeenCalledWith('watch-nathan');
  });

  it('received alerts grouped by day; an SOS opens the SOS screen', async () => {
    setMockScenario('sos');
    const onOpenSos = jest.fn();
    await renderWithProviders(<ZonesAlertsView {...props} onOpenSos={onOpenSos} />);
    await fireEvent.press(await screen.findByRole('radio', { name: 'Alertes reçues' }));
    expect(await screen.findByText("Aujourd'hui")).toBeTruthy();
    const sos = await screen.findAllByRole('button', { name: /SOS/ });
    await fireEvent.press(sos[0]);
    expect(onOpenSos).toHaveBeenCalledWith('alert-nathan-sos');
  });
});
