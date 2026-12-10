import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';

import { setMockScenario } from '@/mocks/testing';
import { renderWithProviders } from '@/test/renderWithProviders';

import { ChildProfileStep } from '../components/ChildProfileStep';
import { LinkWatchStep } from '../components/LinkWatchStep';
import { PrepareWatchStep } from '../components/PrepareWatchStep';
import { watchesRepository } from '../repository';

describe('watch pairing (repository)', () => {
  it('a code starting with 0 is an unknown watch; 15 digits are required', async () => {
    setMockScenario('normal');
    await expect(watchesRepository.linkWatch('012345678901234')).rejects.toMatchObject({ code: 'not_found' });
    await expect(watchesRepository.linkWatch('12345')).rejects.toBeTruthy();
  });

  it('links then creates the watch with a masked SIM and a first position', async () => {
    setMockScenario('empty');
    const link = await watchesRepository.linkWatch('8612 3456 7890 123');
    const watch = await watchesRepository.createWatch({
      linkId: link.linkId,
      childName: 'Léa',
      simPhone: '677001234',
      relation: 'mother',
      operator: 'mtn',
    });
    expect(watch).toMatchObject({ childName: 'Léa', initial: 'L', simPhoneMasked: '+237 6•• •• 12 34' });
    expect(watch.network.operator).toBe('mtn');
    expect(JSON.stringify(watch)).not.toContain('677001234');
    await expect(watchesRepository.getWatches()).resolves.toHaveLength(1);
  });
});

describe('PrepareWatchStep', () => {
  it('"All set" stays disabled until the operator and the 4 items are checked', async () => {
    const onReady = jest.fn();
    await renderWithProviders(<PrepareWatchStep step={3} totalSteps={5} initialOperator={null} onReady={onReady} />);
    const button = screen.getByRole('button', { name: 'Tout est prêt' });
    expect(button).toBeDisabled();
    await fireEvent.press(screen.getByRole('radio', { name: 'MTN' }));
    for (const checkbox of screen.getAllByRole('checkbox')) {
      expect(button).toBeDisabled();
      await fireEvent.press(checkbox);
    }
    expect(button).toBeEnabled();
    await fireEvent.press(button);
    expect(onReady).toHaveBeenCalledWith('mtn');
  });
});

describe('LinkWatchStep', () => {
  it('validates 15 digits, then a code starting with 0 opens the link error', async () => {
    setMockScenario('normal');
    const onUnknownWatch = jest.fn();
    const onLinked = jest.fn();
    await renderWithProviders(
      <LinkWatchStep step={4} totalSteps={5} onLinked={onLinked} onUnknownWatch={onUnknownWatch} />,
    );
    const field = screen.getByLabelText("Code d'enregistrement");
    await fireEvent.changeText(field, '1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Lier la montre' }));
    expect(await screen.findByText('Le code compte 15 chiffres.')).toBeTruthy();

    await fireEvent.changeText(field, '012345678901234');
    await fireEvent.press(screen.getByRole('button', { name: 'Lier la montre' }));
    await waitFor(() => expect(onUnknownWatch).toHaveBeenCalled());
    expect(onLinked).not.toHaveBeenCalled();
  });
});

describe('ChildProfileStep', () => {
  it('requires the relation, then creates the watch', async () => {
    setMockScenario('empty');
    const link = await watchesRepository.linkWatch('861234567890123');
    const onCreated = jest.fn();
    await renderWithProviders(
      <ChildProfileStep
        step={5}
        totalSteps={5}
        linkId={link.linkId}
        operator="orange"
        firstPositionAt={link.firstPositionAt}
        onLinkWatch={jest.fn()}
        onCreated={onCreated}
      />,
    );
    expect(screen.getByText(/Montre connectée · première position reçue il y a \d+ s/)).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText("Prénom de l'enfant"), 'Léa');
    await fireEvent.changeText(screen.getByLabelText('Numéro de la carte SIM de la montre, +237'), '677 00 12 34');
    await fireEvent.press(screen.getByRole('button', { name: 'Terminer' }));
    expect(await screen.findByText("Choisissez votre lien avec l'enfant.")).toBeTruthy();

    await fireEvent.press(screen.getByRole('radio', { name: 'Maman' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Terminer' }));
    await waitFor(() => expect(onCreated).toHaveBeenCalled());
  });
});
