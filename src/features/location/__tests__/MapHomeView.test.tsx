import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { MapHomeView } from '../components/MapHomeView';

const props = () => ({
  unreadAlerts: 2,
  onOpenNotifications: jest.fn(),
  onOpenSettings: jest.fn(),
  onAddWatch: jest.fn(),
  onCall: jest.fn(),
  onMessage: jest.fn(),
  onHistory: jest.fn(),
});

describe('MapHomeView', () => {
  it('Nathan in the school zone, safe, with source, age and battery', async () => {
    setMockScenario('normal');
    const p = props();
    await renderWithProviders(<MapHomeView {...p} />);
    expect(await screen.findByText('Nathan est dans la zone École')).toBeTruthy();
    expect(screen.getByText('En sécurité')).toBeTruthy();
    expect(screen.getByText('GPS · précision 8 m')).toBeTruthy();
    expect(screen.getByText('Batterie 76 %')).toBeTruthy();
    expect(screen.getByLabelText('Notifications, 2 non lues')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Trajets' }));
    expect(p.onHistory).toHaveBeenCalledWith('watch-nathan');
  });

  it('offline child: grey banner and last known position', async () => {
    setMockScenario('offline');
    await renderWithProviders(<MapHomeView {...props()} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Afficher Grâce' }));
    expect(await screen.findByText('Hors ligne depuis 14 h 12 · dernière position connue')).toBeTruthy();
    expect(screen.getByText('Dernière position')).toBeTruthy();
  });

  it('no watch: invites to add one', async () => {
    setMockScenario('empty');
    await renderWithProviders(<MapHomeView {...props()} />);
    expect(await screen.findByText("Ajoutez la montre de votre enfant")).toBeTruthy();
  });
});
