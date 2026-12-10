import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { EmergencyContactsView } from '../components/EmergencyContactsView';

describe('EmergencyContactsView', () => {
  it('SOS numbers in call order, then the allowed contacts with the counter', async () => {
    setMockScenario('normal');
    const onAddContact = jest.fn();
    await renderWithProviders(<EmergencyContactsView onAddContact={onAddContact} onAddWatch={jest.fn()} />);
    expect(await screen.findByText('Appelés en cas de SOS · 3 sur 3')).toBeTruthy();
    expect(
      screen.getByText("Quand Nathan appuie sur SOS, la montre appelle ces numéros dans l'ordre, jusqu'à ce que quelqu'un réponde."),
    ).toBeTruthy();
    expect(screen.getByText('Contacts autorisés · 7 sur 15')).toBeTruthy();
    expect(screen.queryByText('Maman (vous)')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Ajouter un contact' }));
    expect(onAddContact).toHaveBeenCalled();
  });

  it('changes the SOS call order', async () => {
    setMockScenario('normal');
    await renderWithProviders(<EmergencyContactsView onAddContact={jest.fn()} onAddWatch={jest.fn()} />);
    await fireEvent.press(await screen.findByRole('link', { name: "Modifier l'ordre" }));
    expect(screen.getByRole('button', { name: "Monter Maman dans l'ordre d'appel" })).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: "Monter Papa dans l'ordre d'appel" }));
    await waitFor(() => expect(screen.getByRole('button', { name: "Monter Papa dans l'ordre d'appel" })).toBeDisabled());
    await fireEvent.press(screen.getByRole('link', { name: 'Terminé' }));
    expect(screen.queryByRole('button', { name: "Monter Maman dans l'ordre d'appel" })).toBeNull();
  });

  it('no watch: invites to add one', async () => {
    setMockScenario('empty');
    const onAddWatch = jest.fn();
    await renderWithProviders(<EmergencyContactsView onAddContact={jest.fn()} onAddWatch={onAddWatch} />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Ajouter une montre' }));
    expect(onAddWatch).toHaveBeenCalled();
  });
});
