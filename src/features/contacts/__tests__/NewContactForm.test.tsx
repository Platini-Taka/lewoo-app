import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { NewContactForm } from '../components/NewContactForm';
import { contactsRepository } from '../repository';

async function fill(name: string, phone: string) {
  await fireEvent.changeText(await screen.findByLabelText('Nom affiché sur la montre'), name);
  await fireEvent.changeText(screen.getByLabelText('Téléphone, +237'), phone);
}

describe('NewContactForm', () => {
  it('shows the phone book counter from the watch capabilities', async () => {
    setMockScenario('normal');
    await renderWithProviders(<NewContactForm watchId={NATHAN_WATCH_ID} onBack={jest.fn()} onSaved={jest.fn()} />);
    expect(await screen.findByText('7 sur 15')).toBeTruthy();
  });

  it('all SOS numbers taken: asks which one to replace, then confirms', async () => {
    setMockScenario('normal');
    const onSaved = jest.fn();
    await renderWithProviders(<NewContactForm watchId={NATHAN_WATCH_ID} onBack={jest.fn()} onSaved={onSaved} />);
    await fill('Tonton', '690 12 34 56');
    await fireEvent(screen.getByRole('switch', { name: 'Numéro SOS' }), 'valueChange', true);
    // By default the last SOS number is the one replaced.
    expect(screen.getByRole('radio', { name: '3. Tante Mireille' })).toBeChecked();

    await fireEvent.press(screen.getByRole('button', { name: 'Enregistrer le contact' }));
    expect(await screen.findByText(/ne sera plus le numéro SOS 3/)).toBeTruthy();
    expect(onSaved).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('button', { name: 'Remplacer et enregistrer' }));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    const contacts = await contactsRepository.getContacts(NATHAN_WATCH_ID);
    expect(contacts.find((contact) => contact.name === 'Tonton')?.sosOrder).toBe(3);
    expect(contacts.filter((contact) => contact.sosOrder !== null)).toHaveLength(3);
  });

  it('a plain contact is saved without confirmation', async () => {
    setMockScenario('normal');
    const onSaved = jest.fn();
    await renderWithProviders(<NewContactForm watchId={NATHAN_WATCH_ID} onBack={jest.fn()} onSaved={onSaved} />);
    await fill('Voisine', '677112233');
    await fireEvent.press(screen.getByRole('button', { name: 'Enregistrer le contact' }));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
  });
});
