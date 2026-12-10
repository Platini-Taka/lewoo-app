import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { NotificationsView } from '../components/NotificationsView';
import { OfflineWatchView } from '../components/OfflineWatchView';
import { SosAlertView } from '../components/SosAlertView';
import { alertsRepository } from '../repository';

describe('SOS', () => {
  it('shows the child, the current call, who else was told, and the timeline', async () => {
    setMockScenario('sos');
    await renderWithProviders(
      <SosAlertView alertId="alert-nathan-sos" onClose={jest.fn()} onCallChild={jest.fn()} onShowOnMap={jest.fn()} />,
    );
    expect(await screen.findByText('SOS de Nathan')).toBeTruthy();
    expect(screen.getByText('Alerte active')).toBeTruthy();
    expect(screen.getByText('La montre appelle Papa (numéro SOS 2 sur 3)…')).toBeTruthy();
    expect(screen.getByText('GPS · précision 12 m · Akwa, Douala')).toBeTruthy();
    await waitFor(() =>
      expect(
        screen.getByText('Papa et Tante Mireille ont aussi reçu l\'alerte. Un SMS a été envoyé en secours.'),
      ).toBeTruthy(),
    );
    expect(screen.getByText('Appel de la montre vers Maman, sans réponse')).toBeTruthy();
    expect(screen.getByText('Alerte envoyée aux 3 adultes autorisés')).toBeTruthy();
  });

  it('"I\'m on it" takes charge once and records it for the other adults', async () => {
    setMockScenario('sos');
    const onCallChild = jest.fn();
    await renderWithProviders(
      <SosAlertView alertId="alert-nathan-sos" onClose={jest.fn()} onCallChild={onCallChild} onShowOnMap={jest.fn()} />,
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'Appeler Nathan' }));
    expect(onCallChild).toHaveBeenCalledWith('watch-nathan');

    await fireEvent.press(screen.getByRole('button', { name: "Je m'en occupe" }));
    expect(await screen.findAllByText('Vous vous en occupez')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Pris en charge' })).toBeDisabled();

    const alerts = await alertsRepository.getAlerts({ types: ['sos'] });
    const sos = alerts[0];
    expect(sos?.handledBy).toBe('member-mom');
    // Idempotent: a second press adds nothing.
    await alertsRepository.handleAlert('alert-nathan-sos');
    const again = (await alertsRepository.getAlerts({ types: ['sos'] }))[0];
    expect(again?.type === 'sos' && again.details.timeline.filter((event) => event.kind === 'handled')).toHaveLength(1);
  });

  it('unknown alert: a clear message', async () => {
    setMockScenario('normal');
    await renderWithProviders(
      <SosAlertView alertId="nope" onClose={jest.fn()} onCallChild={jest.fn()} onShowOnMap={jest.fn()} />,
    );
    expect(await screen.findByText("Cette alerte n'est plus active.")).toBeTruthy();
  });
});

describe('Notifications', () => {
  it('filters, opens an alert, marks all read', async () => {
    setMockScenario('offline');
    const onOpen = jest.fn();
    await renderWithProviders(<NotificationsView onBack={jest.fn()} onOpen={onOpen} />);
    const offline = await screen.findByText('Montre de Grâce hors ligne');
    expect(screen.getByText('Aujourd\'hui')).toBeTruthy();

    await fireEvent.press(offline);
    expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ type: 'offline' }));

    await fireEvent.press(screen.getByRole('button', { name: 'Messages' }));
    expect(screen.queryByText('Montre de Grâce hors ligne')).toBeNull();
    expect(screen.getByText('Nouveau message vocal de Nathan')).toBeTruthy();

    await fireEvent.press(screen.getByRole('link', { name: 'Tout marquer lu' }));
    await waitFor(() => expect(screen.queryByRole('link', { name: 'Tout marquer lu' })).toBeNull());
  });

  it('error scenario: error state', async () => {
    setMockScenario('error');
    await renderWithProviders(<NotificationsView onBack={jest.fn()} onOpen={jest.fn()} />);
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeTruthy();
  });
});

describe('Offline watch', () => {
  it('ranks causes and asks before the paid wake-up SMS', async () => {
    setMockScenario('offline');
    await renderWithProviders(
      <OfflineWatchView watchId="watch-grace" onBack={jest.fn()} onShowOnMap={jest.fn()} onContactSupport={jest.fn()} />,
    );
    expect(await screen.findByText('La montre de Grâce ne répond plus')).toBeTruthy();
    expect(screen.getByText('8 % à la dernière connexion : cause la plus probable')).toBeTruthy();
    expect(screen.getByText("Inactif à cette heure : ce n'est pas la cause")).toBeTruthy();
    expect(await screen.findByText(/Dernière position connue : Maison/)).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Envoyer un SMS de réveil à la montre' }));
    expect(screen.getByText('Envoyer un SMS de réveil ?')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Envoyer le SMS' }));
    expect(await screen.findByText(/SMS de réveil envoyé à .* \(simulation\)/)).toBeTruthy();
  });
});
