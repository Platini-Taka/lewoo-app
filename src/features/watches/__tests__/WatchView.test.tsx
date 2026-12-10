import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { WatchView } from '../components/WatchView';
import { watchesRepository } from '../repository';

const props = {
  onOpenActivity: jest.fn(),
  onOpenSettings: jest.fn(),
  onOpenDiagnostic: jest.fn(),
  onAddWatch: jest.fn(),
};

describe('WatchView', () => {
  it('status card, modes, and a frequency change saved on the watch', async () => {
    setMockScenario('normal');
    await renderWithProviders(<WatchView canManage {...props} />);
    expect(await screen.findByText('Montre de Nathan')).toBeTruthy();
    expect(screen.getByText('Recommandé. 1 minute vide la batterie plus vite.')).toBeTruthy();
    expect(screen.getByText('Lun.–ven. · 7 h 30–12 h, 13 h–15 h 30')).toBeTruthy();
    expect(screen.getByText('Réseau coupé de 22 h–6 h')).toBeTruthy();

    await fireEvent.press(screen.getByRole('radio', { name: '1 min' }));
    expect(await screen.findByText('Toutes les minutes : la batterie tiendra nettement moins longtemps.')).toBeTruthy();
    const watch = await watchesRepository.getWatch(NATHAN_WATCH_ID);
    expect(watch.settings.locationIntervalMin).toBe(1);
  });

  it('turning the watch off asks first', async () => {
    setMockScenario('normal');
    await renderWithProviders(<WatchView canManage {...props} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Éteindre à distance' }));
    expect(screen.getByText('Éteindre la montre de Nathan ?')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Éteindre la montre' }));
    await waitFor(() => expect(screen.getByText("La montre de Nathan va s'éteindre.")).toBeTruthy());
  });

  it('without the right, settings are read only', async () => {
    setMockScenario('normal');
    await renderWithProviders(<WatchView canManage={false} {...props} />);
    expect(await screen.findByText("Vous consultez les réglages : seul l'administrateur peut les modifier.")).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Éteindre à distance' })).toBeDisabled();
  });
});
