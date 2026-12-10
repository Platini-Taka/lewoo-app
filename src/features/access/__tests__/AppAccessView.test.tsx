import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { AppAccessView } from '../components/AppAccessView';

describe('AppAccessView', () => {
  it('adults with their role and rights; the admin can invite', async () => {
    setMockScenario('normal');
    const onInvite = jest.fn();
    await renderWithProviders(<AppAccessView onBack={jest.fn()} onInvite={onInvite} />);
    expect(await screen.findByText('Maman (vous)')).toBeTruthy();
    expect(screen.getByText("Accès à l'application")).toBeTruthy();
    expect(screen.getByText('Tous les droits')).toBeTruthy();
    expect(screen.getByText('Position et alertes SOS')).toBeTruthy();
    expect(screen.getByText('Lecture')).toBeTruthy();
    // The watch contacts moved to the Contacts tab.
    expect(screen.queryByText('+237 6•• •• 19 74')).toBeNull();
    await fireEvent.press(await screen.findByRole('link', { name: 'Inviter' }));
    expect(onInvite).toHaveBeenCalled();
  });

  it('error: retry', async () => {
    setMockScenario('error');
    await renderWithProviders(<AppAccessView onBack={jest.fn()} onInvite={jest.fn()} />);
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeTruthy();
  });
});
