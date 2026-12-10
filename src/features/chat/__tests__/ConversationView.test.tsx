import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { ConversationView } from '../components/ConversationView';

const props = { onCall: jest.fn(), onVideoCall: jest.fn(), onAddWatch: jest.fn() };

describe('ConversationView', () => {
  it('bubbles with author, time and status as seen on the watch', async () => {
    setMockScenario('normal');
    await renderWithProviders(<ConversationView {...props} />);
    expect(await screen.findByText('Je viens te chercher à 17 h')).toBeTruthy();
    expect(screen.getByText('Montre en ligne · batterie 76 %')).toBeTruthy();
    expect(screen.getByText(/^Maman · .* · lu sur la montre$/)).toBeTruthy();
    expect(screen.getByText(/^Papa · .* · reçu par la montre$/)).toBeTruthy();
    expect(screen.getByText(/^Nathan · .* · nouveau$/)).toBeTruthy();
    expect(screen.getByLabelText('Écouter le nouveau message de 9 secondes')).toBeTruthy();
  });

  it('a text is limited by the watch, counted, sent and added to the list', async () => {
    setMockScenario('normal');
    await renderWithProviders(<ConversationView {...props} />);
    await screen.findByText('Je viens te chercher à 17 h');
    expect(screen.getByText('0/30')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Message texte'), 'À tout à l’heure');
    expect(screen.getByText('16/30')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Envoyer' }));
    expect(await screen.findByText('À tout à l’heure')).toBeTruthy();
    await waitFor(() => expect(screen.getByText('0/30')).toBeTruthy());
  });
});
