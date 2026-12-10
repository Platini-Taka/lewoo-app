import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { FamilyView } from '../components/FamilyView';

describe('FamilyView', () => {
  it('SOS numbers in call order, adults with their role, phone book counter', async () => {
    setMockScenario('normal');
    const onAddContact = jest.fn();
    await renderWithProviders(<FamilyView onInvite={jest.fn()} onAddContact={onAddContact} />);
    expect(await screen.findByText('Numéros SOS · 3 sur 3')).toBeTruthy();
    expect(screen.getByText('+237 6•• •• 41 12')).toBeTruthy();
    expect(screen.getByText('Maman (vous)')).toBeTruthy();
    expect(screen.getByText('Tous les droits')).toBeTruthy();
    expect(screen.getByText('Position et alertes SOS')).toBeTruthy();
    expect(screen.getByText('Lecture')).toBeTruthy();
    expect(screen.getByText('Répertoire de la montre · 7 sur 15')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Ajouter un contact' }));
    expect(onAddContact).toHaveBeenCalled();
  });

  it('no watch: an empty state', async () => {
    setMockScenario('empty');
    await renderWithProviders(<FamilyView onInvite={jest.fn()} onAddContact={jest.fn()} />);
    expect(await screen.findByText('Ajoutez la montre de votre enfant pour gérer sa famille et ses contacts.')).toBeTruthy();
  });
});
