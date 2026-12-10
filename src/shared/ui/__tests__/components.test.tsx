import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '@/test/renderWithProviders';

import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { ChoiceGroup } from '../ChoiceGroup';
import { ConfirmDialog } from '../ConfirmDialog';
import { EmptyState } from '../EmptyState';
import { ErrorState } from '../ErrorState';
import { Field } from '../Field';
import { IconButton } from '../IconButton';
import { ListRow } from '../ListRow';
import { SegmentedControl } from '../SegmentedControl';
import { Toggle } from '../Toggle';

describe('shared/ui', () => {
  it('Button: a named button; disabled and loading block the press', async () => {
    const onPress = jest.fn();
    const { rerender } = await renderWithProviders(<Button label="Continuer" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Continuer' }));
    expect(onPress).toHaveBeenCalledTimes(1);

    await rerender(<Button label="Continuer" onPress={onPress} disabled />);
    expect(screen.getByRole('button', { name: 'Continuer' }).props.accessibilityState).toMatchObject({ disabled: true });
    await fireEvent.press(screen.getByRole('button', { name: 'Continuer' }));
    await rerender(<Button label="Continuer" onPress={onPress} loading />);
    expect(screen.getByRole('button', { name: 'Continuer' }).props.accessibilityState).toMatchObject({ busy: true });
    await fireEvent.press(screen.getByRole('button', { name: 'Continuer' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('IconButton: announced by its label, with at least a 44 px target', async () => {
    const onPress = jest.fn();
    await renderWithProviders(<IconButton icon="close" accessibilityLabel="Fermer" onPress={onPress} size={24} />);
    const button = screen.getByRole('button', { name: 'Fermer' });
    await fireEvent.press(button);
    expect(onPress).toHaveBeenCalled();
    const style = [button.props.style].flat(3).reduce<Record<string, unknown>>((all, part) => ({ ...all, ...(part ?? {}) }), {});
    expect(Number(style.width)).toBeGreaterThanOrEqual(44);
    expect(Number(style.height)).toBeGreaterThanOrEqual(44);
  });

  it('Toggle: a switch that announces its state', async () => {
    const onValueChange = jest.fn();
    await renderWithProviders(<Toggle value={false} onValueChange={onValueChange} accessibilityLabel="Heures calmes" />);
    const toggle = screen.getByRole('switch', { name: 'Heures calmes' });
    expect(toggle.props.accessibilityState).toMatchObject({ checked: false });
    await fireEvent(toggle, 'valueChange', true);
    expect(onValueChange).toHaveBeenCalledWith(true);
  });

  it('Checkbox: checked state announced, toggled on press', async () => {
    const onChange = jest.fn();
    await renderWithProviders(<Checkbox checked={false} onChange={onChange} label="Nathan" />);
    const box = screen.getByRole('checkbox', { name: 'Nathan' });
    expect(box.props.accessibilityState).toMatchObject({ checked: false });
    await fireEvent.press(box);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('ChoiceGroup and SegmentedControl: radio options, the selected one announced', async () => {
    const onChoice = jest.fn();
    const onSegment = jest.fn();
    await renderWithProviders(
      <>
        <ChoiceGroup
          label="Opérateur"
          options={[
            { value: 'orange', label: 'Orange' },
            { value: 'mtn', label: 'MTN' },
          ]}
          value="orange"
          onChange={onChoice}
        />
        <SegmentedControl
          accessibilityLabel="Fréquence"
          options={[
            { value: 'normal', label: 'Normale' },
            { value: 'eco', label: 'Économie' },
          ]}
          value="normal"
          onChange={onSegment}
        />
      </>,
    );
    expect(screen.getByRole('radio', { name: 'Orange' }).props.accessibilityState).toMatchObject({ selected: true });
    await fireEvent.press(screen.getByRole('radio', { name: 'MTN' }));
    expect(onChoice).toHaveBeenCalledWith('mtn');
    await fireEvent.press(screen.getByRole('radio', { name: 'Économie' }));
    expect(onSegment).toHaveBeenCalledWith('eco');
  });

  it('Field: labelled input, the error is shown', async () => {
    const onChangeText = jest.fn();
    await renderWithProviders(<Field label="Téléphone" prefix="+237" value="" onChangeText={onChangeText} error="Entrez 9 chiffres." />);
    await fireEvent.changeText(screen.getByLabelText('Téléphone, +237'), '699');
    expect(onChangeText).toHaveBeenCalledWith('699');
    expect(screen.getByText('Entrez 9 chiffres.')).toBeTruthy();
  });

  it('ListRow: a button only when pressable', async () => {
    const onPress = jest.fn();
    await renderWithProviders(
      <>
        <ListRow title="Notifications" subtitle="Toutes activées" onPress={onPress} />
        <ListRow title="Version" subtitle="1.0.0" />
      </>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Notifications, Toutes activées' }));
    expect(onPress).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /Version/ })).toBeNull();
  });

  it('ConfirmDialog: nothing until visible; an irreversible action needs the typed word', async () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    const props = {
      title: 'Supprimer le compte ?',
      message: 'Action définitive.',
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      tone: 'danger' as const,
      typeToConfirm: { word: 'SUPPRIMER', label: 'Tapez SUPPRIMER' },
      onConfirm,
      onCancel,
    };
    const { rerender } = await renderWithProviders(<ConfirmDialog {...props} visible={false} />);
    expect(screen.queryByText('Supprimer le compte ?')).toBeNull();

    await rerender(<ConfirmDialog {...props} visible />);
    await fireEvent.press(screen.getByRole('button', { name: 'Supprimer' }));
    expect(onConfirm).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText('Tapez SUPPRIMER'), 'supprimer');
    await fireEvent.press(screen.getByRole('button', { name: 'Supprimer' }));
    expect(onConfirm).toHaveBeenCalled();
    const cancel = screen.getAllByRole('button', { name: 'Annuler' });
    await fireEvent.press(cancel[cancel.length - 1]);
    expect(onCancel).toHaveBeenCalled();
  });

  it('EmptyState and ErrorState: a message, and a retry action on error', async () => {
    const onRetry = jest.fn();
    await renderWithProviders(
      <>
        <EmptyState title="Aucune alerte" message="Tout va bien." />
        <ErrorState onRetry={onRetry} />
      </>,
    );
    expect(screen.getByText('Aucune alerte')).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Impossible de charger les données' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Réessayer' }));
    expect(onRetry).toHaveBeenCalled();
  });
});
