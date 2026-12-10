import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { Pressable, Text } from 'react-native';

import { useAuthStatus, useWatchSetup } from '@/features/auth';
import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';
import { PrivacyView } from '../components/PrivacyView';
import { SettingsView } from '../components/SettingsView';

/** Shows the session status, and signs in (end of onboarding) when pressed. */
function SessionProbe() {
  const status = useAuthStatus();
  const { onboardingCompleted } = useWatchSetup();
  return (
    <Pressable onPress={onboardingCompleted} accessibilityRole="button" accessibilityLabel="probe-sign-in">
      <Text>{`status:${status}`}</Text>
    </Pressable>
  );
}

const settingsProps = () => ({
  onBack: jest.fn(),
  onSecurity: jest.fn(),
  onAdults: jest.fn(),
  onMyWatches: jest.fn(),
  onNotifications: jest.fn(),
  onSubscription: jest.fn(),
  onPrivacy: jest.fn(),
  onHelp: jest.fn(),
});

describe('SettingsView', () => {
  it('profile, counts, plan, and sign-out after confirmation', async () => {
    setMockScenario('normal');
    await renderWithProviders(
      <>
        <SessionProbe />
        <SettingsView {...settingsProps()} />
      </>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'probe-sign-in' }));
    expect(screen.getByText('status:signedIn')).toBeTruthy();
    expect(await screen.findByText('Aïcha')).toBeTruthy();
    expect(screen.getByText('+237 6•• •• 41 12')).toBeTruthy();
    expect(screen.getByText('Gratuit')).toBeTruthy();
    expect(screen.getByText(/^Version /)).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Se déconnecter' }));
    expect(screen.getByText('Se déconnecter ?')).toBeTruthy();
    const buttons = screen.getAllByRole('button', { name: 'Se déconnecter' });
    await fireEvent.press(buttons[buttons.length - 1]);
    await waitFor(() => expect(screen.getByText('status:signedOut')).toBeTruthy());
  });
});

describe('PrivacyView', () => {
  it('the no-silent-listening sentence, and erasing the history asks first', async () => {
    setMockScenario('normal');
    await renderWithProviders(<PrivacyView onBack={jest.fn()} />);
    expect(
      screen.getByText("L'écoute discrète n'existe pas dans Lewoo Heart rate : l'enfant voit toujours quand un appel ou une photo est en cours."),
    ).toBeTruthy();
    expect(await screen.findByText('Papa a consulté la position de Nathan')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: "Effacer l'historique des positions" }));
    await fireEvent.press(screen.getByRole('button', { name: "Effacer l'historique" }));
    expect(await screen.findByText("L'historique des positions a été effacé.")).toBeTruthy();
  });

  it('deleting the account needs the word SUPPRIMER', async () => {
    setMockScenario('normal');
    await renderWithProviders(
      <>
        <SessionProbe />
        <PrivacyView onBack={jest.fn()} />
      </>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'probe-sign-in' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Supprimer mon compte' }));
    const confirm = screen.getByRole('button', { name: 'Supprimer définitivement' });
    expect(confirm).toBeDisabled();
    await fireEvent.changeText(screen.getByLabelText('Tapez SUPPRIMER pour confirmer'), 'supprimer');
    expect(screen.getByRole('button', { name: 'Supprimer définitivement' })).toBeEnabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Supprimer définitivement' }));
    await waitFor(() => expect(screen.getByText('status:signedOut')).toBeTruthy());
  });
});
