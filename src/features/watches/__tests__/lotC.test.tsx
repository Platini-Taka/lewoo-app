import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { ActivityView } from '../components/ActivityView';
import { LinkErrorView } from '../components/LinkErrorView';
import { MyWatchesView } from '../components/MyWatchesView';
import { VideoCallView } from '../components/VideoCallView';
import { watchesRepository } from '../repository';

describe('watches repository: activity and reward', () => {
  it('Nathan: 6 240 of 8 000 steps, a 7-day week ending today, last night 20:50 → 6:00', async () => {
    setMockScenario('normal');
    const activity = await watchesRepository.getActivity(NATHAN_WATCH_ID);
    expect(activity).toMatchObject({ steps: 6240, stepGoal: 8000, distanceM: 4100, exerciseMin: 52 });
    expect(activity?.week).toHaveLength(7);
    expect(activity?.week[6]?.steps).toBe(6240);
    const bedtime = new Date(activity?.sleep?.bedtimeAt ?? '');
    expect([bedtime.getHours(), bedtime.getMinutes()]).toEqual([20, 50]);
  });

  it('a reward needs the watch online', async () => {
    setMockScenario('offline');
    await expect(watchesRepository.sendReward(GRACE_WATCH_ID, 'star')).rejects.toMatchObject({ code: 'watch_offline' });
    await expect(watchesRepository.sendReward(NATHAN_WATCH_ID, 'star')).resolves.toHaveProperty('sentAt');
  });
});

describe('ActivityView', () => {
  it('ring, key figures, sleep, the non-medical notice and the reward', async () => {
    setMockScenario('normal');
    await renderWithProviders(<ActivityView watchId={NATHAN_WATCH_ID} onBack={jest.fn()} />);
    expect(await screen.findByText('Activité de Nathan')).toBeTruthy();
    expect(screen.getByText('Données indicatives de la montre, non médicales.')).toBeTruthy();
    expect(screen.getByLabelText("78 % de l'objectif de pas atteint")).toBeTruthy();
    expect(screen.getByText('4,1 km')).toBeTruthy();
    expect(screen.getByText('52 min')).toBeTruthy();
    expect(screen.getByText('9 h 10')).toBeTruthy();
    expect(screen.getByText('Couché à 20 h 50 · réveillé à 6 h 00')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Envoyer une récompense' }));
    expect(await screen.findByText('Récompense envoyée : Nathan la verra sur sa montre.')).toBeTruthy();
  });
});

describe('VideoCallView', () => {
  it('shows the child, the watch network, the data note, and hangs up', async () => {
    setMockScenario('normal');
    const onHangUp = jest.fn();
    await renderWithProviders(<VideoCallView watchId={NATHAN_WATCH_ID} onHangUp={onHangUp} />);
    expect(await screen.findByText('Nathan')).toBeTruthy();
    expect(screen.getByText('0:00 · réseau 4G de la montre')).toBeTruthy();
    expect(screen.getByText('Environ 5 Mo de données par minute')).toBeTruthy();
    expect(screen.getByText("La montre affiche l'appel : Nathan voit qu'il est en cours.")).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Couper le micro' }));
    expect(screen.getByRole('button', { name: 'Rétablir le micro' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Raccrocher' }));
    expect(onHangUp).toHaveBeenCalled();
  });

  it('offline watch: no call, a clear message', async () => {
    setMockScenario('offline');
    await renderWithProviders(<VideoCallView watchId={GRACE_WATCH_ID} onHangUp={jest.fn()} />);
    expect(await screen.findByText("La montre de Grâce est hors ligne : l'appel est impossible.")).toBeTruthy();
  });
});

describe('MyWatchesView', () => {
  it('one card per child with status, battery and firmware; admin can add a watch', async () => {
    setMockScenario('offline');
    const onAddWatch = jest.fn();
    await renderWithProviders(
      <MyWatchesView isAdmin onBack={jest.fn()} onOpenWatch={jest.fn()} onAddWatch={onAddWatch} />,
    );
    expect(await screen.findByText('Nathan')).toBeTruthy();
    expect(screen.getByText('Grâce')).toBeTruthy();
    expect(screen.getByText('En ligne')).toBeTruthy();
    expect(screen.getByText('Hors ligne depuis 14 h 12')).toBeTruthy();
    expect(screen.getByText('Batterie 8 %')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ajouter une montre' }));
    expect(onAddWatch).toHaveBeenCalled();
  });

  it('not an administrator: adding is disabled and explained', async () => {
    setMockScenario('normal');
    await renderWithProviders(
      <MyWatchesView isAdmin={false} onBack={jest.fn()} onOpenWatch={jest.fn()} onAddWatch={jest.fn()} />,
    );
    await screen.findByText('Nathan');
    expect(screen.getByRole('button', { name: 'Ajouter une montre' })).toBeDisabled();
    expect(screen.getByText(/Seul l'administrateur du compte/)).toBeTruthy();
  });
});

describe('LinkErrorView', () => {
  it('three numbered causes and the three ways out', async () => {
    const onRetryScan = jest.fn();
    const onEnterCode = jest.fn();
    const onContactSupport = jest.fn();
    await renderWithProviders(
      <LinkErrorView onBack={jest.fn()} onRetryScan={onRetryScan} onEnterCode={onEnterCode} onContactSupport={onContactSupport} />,
    );
    expect(screen.getByText("Ce QR code n'est pas reconnu")).toBeTruthy();
    expect(screen.getByLabelText(/^1\. QR code d'une autre application/)).toBeTruthy();
    expect(screen.getByLabelText(/^2\. Montre déjà liée/)).toBeTruthy();
    expect(screen.getByLabelText(/^3\. Image floue/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Réessayer le scan' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Saisir le code à la main' }));
    await fireEvent.press(screen.getByText("Contacter l'assistance"));
    await waitFor(() => expect(onContactSupport).toHaveBeenCalled());
    expect(onRetryScan).toHaveBeenCalled();
    expect(onEnterCode).toHaveBeenCalled();
  });
});
