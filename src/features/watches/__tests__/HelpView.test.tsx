import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '@/test/renderWithProviders';

import { HelpView } from '../components/HelpView';

describe('HelpView', () => {
  it('local FAQ search (accents ignored), shortcuts and simulated contact', async () => {
    const onArticle = jest.fn();
    await renderWithProviders(
      <HelpView onBack={jest.fn()} onOfflineWatch={jest.fn()} onLinkWatch={jest.fn()} onArticle={onArticle} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Position imprécise' }));
    expect(onArticle).toHaveBeenCalledWith('inaccurate');

    await fireEvent.changeText(screen.getByLabelText("Rechercher dans l'aide"), 'ecoute');
    expect(screen.getByText('Puis-je écouter discrètement ?')).toBeTruthy();
    expect(screen.queryByText('Combien de temps dure la batterie ?')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: /Être rappelé/ }));
    expect(screen.getByText('Demande enregistrée : nous vous rappelons au plus vite.')).toBeTruthy();
  });
});
