import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';

import { setMockScenario } from '@/mocks/testing';
import { i18n } from '@/shared/i18n';
import { LanguageSwitch } from '@/shared/ui';

import { SignInForm } from '../components/SignInForm';
import { useSessionStore } from '../sessionStore';

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    // gcTime Infinity: no 5-minute cache timers left running after the tests.
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false, gcTime: Infinity } },
  });
  return (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    </I18nextProvider>
  );
}

describe('SignInForm', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('fr');
    useSessionStore.getState().signOut();
  });

  it('shows translated errors under empty fields', async () => {
    setMockScenario('normal');
    await render(<SignInForm onForgotPassword={jest.fn()} />, { wrapper });
    await fireEvent.press(screen.getByRole('button', { name: 'Se connecter' }));
    await waitFor(() => expect(screen.getAllByText('Champ obligatoire.')).toHaveLength(2));
    expect(useSessionStore.getState().status).toBe('signedOut');
  });

  it('rejects a malformed identifier', async () => {
    setMockScenario('normal');
    await render(<SignInForm onForgotPassword={jest.fn()} />, { wrapper });
    await fireEvent.changeText(screen.getByLabelText('Téléphone ou e-mail'), '12');
    await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'motdepasse');
    await fireEvent.press(screen.getByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByText('Entrez un numéro à 9 chiffres ou une adresse e-mail.')).toBeTruthy();
  });

  it('signs in: the session is stored with a token, never the password', async () => {
    setMockScenario('normal');
    await render(<SignInForm onForgotPassword={jest.fn()} />, { wrapper });
    await fireEvent.changeText(screen.getByLabelText('Téléphone ou e-mail'), '699 00 11 22');
    await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'motdepasse');
    await fireEvent.press(screen.getByRole('button', { name: 'Se connecter' }));
    await waitFor(() => expect(useSessionStore.getState().status).toBe('signedIn'));
    const state = useSessionStore.getState();
    expect(state.accessToken).toMatch(/^sim_/);
    expect(JSON.stringify(state)).not.toContain('motdepasse');
  });

  it('error scenario: shows a clear network message', async () => {
    setMockScenario('error');
    await render(<SignInForm onForgotPassword={jest.fn()} />, { wrapper });
    await fireEvent.changeText(screen.getByLabelText('Téléphone ou e-mail'), 'parent@example.com');
    await fireEvent.changeText(screen.getByLabelText('Mot de passe'), 'motdepasse');
    await fireEvent.press(screen.getByRole('button', { name: 'Se connecter' }));
    expect(await screen.findByText('Connexion impossible. Vérifiez votre réseau et réessayez.')).toBeTruthy();
  });
});

describe('LanguageSwitch', () => {
  it('switches the app language at once', async () => {
    await i18n.changeLanguage('fr');
    await render(<LanguageSwitch />, { wrapper });
    await fireEvent.press(screen.getByRole('radio', { name: 'English' }));
    await waitFor(() => expect(i18n.language).toBe('en'));
    expect(screen.getByRole('radio', { name: 'English' })).toBeChecked();
    await i18n.changeLanguage('fr');
  });
});
