import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { ForgotPasswordView } from '../components/ForgotPasswordView';
import { SubscriptionView } from '../components/SubscriptionView';
import { authRepository } from '../repository';

describe('password reset', () => {
  it('repository: only the development code is accepted, the password is not returned', async () => {
    setMockScenario('normal');
    const input = { phone: '699001122', password: 'nouveau-mdp', code: '000000' };
    await expect(authRepository.resetPassword(input)).rejects.toMatchObject({ code: 'invalid_code' });
    await expect(authRepository.resetPassword({ ...input, code: '123456' })).resolves.toBeUndefined();
  });

  it('number, code, new password confirmed, then done', async () => {
    setMockScenario('normal');
    const onDone = jest.fn();
    await renderWithProviders(<ForgotPasswordView onBack={jest.fn()} onDone={onDone} />);
    await fireEvent.changeText(screen.getByLabelText('Numéro de téléphone, +237'), '699 00 11 22');
    await fireEvent.press(screen.getByRole('button', { name: 'Recevoir un code' }));
    expect(await screen.findByText(/Code envoyé au \+237 6•• •• 11 22/)).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Code à 6 chiffres'), '123456');
    await fireEvent.changeText(screen.getByLabelText('Nouveau mot de passe'), 'Lewoo-2026!');
    await fireEvent.changeText(screen.getByLabelText('Confirmer le mot de passe'), 'autre-chose');
    await fireEvent.press(screen.getByRole('button', { name: 'Changer le mot de passe' }));
    expect(await screen.findByText('Les deux mots de passe ne correspondent pas.')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Confirmer le mot de passe'), 'Lewoo-2026!');
    await fireEvent.press(screen.getByRole('button', { name: 'Changer le mot de passe' }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
  });
});

describe('SubscriptionView', () => {
  it('both plans, mobile money payment confirmed, approval simulated, then Plus', async () => {
    setMockScenario('normal');
    await renderWithProviders(<SubscriptionView onBack={jest.fn()} />);
    expect(await screen.findByText('Formule actuelle')).toBeTruthy();
    expect(screen.getByText('[VOTRE PRIX] FCFA par mois')).toBeTruthy();
    expect(screen.getByText('Montres et adultes illimités')).toBeTruthy();
    expect(screen.getByText('Résiliable à tout moment, sans frais.')).toBeTruthy();

    await fireEvent.press(screen.getByRole('radio', { name: 'MTN MoMo' }));
    await fireEvent.changeText(screen.getByLabelText('Numéro du compte MTN MoMo, +237'), '677 88 99 00');
    await fireEvent.press(screen.getByRole('button', { name: 'Payer' }));
    expect(await screen.findByText('Passer à Lewoo Plus ?')).toBeTruthy();
    const pay = screen.getAllByRole('button', { name: 'Payer' });
    await fireEvent.press(pay[pay.length - 1]);

    expect(await screen.findByText(/Validez le paiement sur votre téléphone avec votre code secret MTN MoMo/)).toBeTruthy();
    expect(screen.getByText("Simulation : aucun paiement réel n'est effectué.")).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: "J'ai validé le paiement" }));
    expect(await screen.findByText('Bienvenue dans Lewoo Plus !')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Résilier Lewoo Plus' })).toBeTruthy();
  });

  it('card: no card field, only a note', async () => {
    setMockScenario('normal');
    await renderWithProviders(<SubscriptionView onBack={jest.fn()} />);
    await fireEvent.press(await screen.findByRole('radio', { name: 'Carte bancaire' }));
    expect(screen.getByText(/Aucune donnée de carte/)).toBeTruthy();
    expect(screen.queryByLabelText(/Numéro du compte/)).toBeNull();
  });
});
