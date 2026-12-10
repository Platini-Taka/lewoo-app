import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { SignUpStep } from '../components/SignUpStep';
import { VerifyCodeStep } from '../components/VerifyCodeStep';
import { useSessionStore } from '../sessionStore';

describe('SignUpStep', () => {
  beforeEach(() => {
    setMockScenario('normal');
    useSessionStore.getState().signOut();
  });

  it('shows translated errors under each field and requires the terms', async () => {
    await renderWithProviders(<SignUpStep onBack={jest.fn()} onCodeSent={jest.fn()} />);
    expect(screen.getByText('Étape 1 sur 5')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Numéro de téléphone, +237'), '12');
    await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'court');
    await fireEvent.press(screen.getByRole('button', { name: 'Recevoir le code par SMS' }));
    expect(await screen.findByText('2 caractères minimum.')).toBeTruthy();
    expect(screen.getByText('Entrez 9 chiffres commençant par 6.')).toBeTruthy();
    expect(screen.getByText('8 caractères minimum.')).toBeTruthy();
    expect(screen.getByText('Acceptez les conditions pour continuer.')).toBeTruthy();
  });

  it('sends the code: step 2 reached, the password is not kept', async () => {
    const onCodeSent = jest.fn();
    await renderWithProviders(<SignUpStep onBack={jest.fn()} onCodeSent={onCodeSent} />);
    await fireEvent.changeText(screen.getByLabelText('Nom complet'), 'Aïcha N.');
    await fireEvent.changeText(screen.getByLabelText('Numéro de téléphone, +237'), '699 00 11 22');
    await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'Douala-2026!');
    expect(screen.getByLabelText('Sécurité du mot de passe : forte')).toBeTruthy();
    await fireEvent.press(screen.getByRole('checkbox'));
    await fireEvent.press(screen.getByRole('button', { name: 'Recevoir le code par SMS' }));
    await waitFor(() => expect(onCodeSent).toHaveBeenCalled());
    const state = useSessionStore.getState();
    expect(state).toMatchObject({ status: 'onboarding', step: 'verify-code' });
    expect(state.verification?.phoneMasked).toBe('+237 6•• •• 11 22');
    expect(JSON.stringify(state)).not.toContain('Douala-2026!');
  });
});

describe('VerifyCodeStep', () => {
  beforeEach(() => {
    setMockScenario('normal');
    useSessionStore.getState().signOut();
    useSessionStore
      .getState()
      .codeSent('699001122', { phoneMasked: '+237 6•• •• 11 22', codeLength: 6, resendAfterS: 30 });
  });

  it('a wrong code shows a clear error', async () => {
    const onVerified = jest.fn();
    await renderWithProviders(<VerifyCodeStep onBack={jest.fn()} onVerified={onVerified} onEditPhone={jest.fn()} />);
    expect(screen.getByText(/envoyé par SMS au \+237 6•• •• 11 22/)).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Code à 6 chiffres'), '482913');
    await fireEvent.press(screen.getByRole('button', { name: 'Vérifier' }));
    expect(await screen.findByText('Code incorrect. Vérifiez le SMS reçu et réessayez.')).toBeTruthy();
    expect(onVerified).not.toHaveBeenCalled();
  });

  it('123456 (development) signs in and moves to step 3; a pasted code is cleaned', async () => {
    const onVerified = jest.fn();
    await renderWithProviders(<VerifyCodeStep onBack={jest.fn()} onVerified={onVerified} onEditPhone={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText('Code à 6 chiffres'), '123 456');
    await fireEvent.press(screen.getByRole('button', { name: 'Vérifier' }));
    await waitFor(() => expect(onVerified).toHaveBeenCalled());
    expect(useSessionStore.getState()).toMatchObject({ step: 'prepare-watch', verification: null });
    expect(useSessionStore.getState().accessToken).toMatch(/^sim_/);
  });

  it('"Change the number" goes back to step 1', async () => {
    const onEditPhone = jest.fn();
    await renderWithProviders(<VerifyCodeStep onBack={jest.fn()} onVerified={jest.fn()} onEditPhone={onEditPhone} />);
    expect(screen.getByText(/Nouveau code dans/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('link', { name: 'Modifier le numéro' }));
    expect(onEditPhone).toHaveBeenCalled();
    expect(useSessionStore.getState().step).toBe('sign-up');
  });
});
