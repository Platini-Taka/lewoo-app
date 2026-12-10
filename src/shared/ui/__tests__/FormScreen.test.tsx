import { afterEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';
import { TextInput } from 'react-native';

import { renderWithProviders } from '@/test/renderWithProviders';

import { Field } from '../Field';
import { FormScreen } from '../FormScreen';

const original = TextInput.State.currentlyFocusedInput;

function setCurrentlyFocusedInput(value: unknown) {
  Object.defineProperty(TextInput.State, 'currentlyFocusedInput', { value, configurable: true, writable: true });
}

describe('FormScreen', () => {
  afterEach(() => {
    setCurrentlyFocusedInput(original);
  });

  it('focusing a field works where currentlyFocusedInput does not exist (react-native-web)', async () => {
    // Simulates react-native-web, which has no such function.
    setCurrentlyFocusedInput(undefined);
    await renderWithProviders(
      <FormScreen>
        <Field label="Nom complet" value="" onChangeText={() => undefined} />
      </FormScreen>,
    );
    await expect(fireEvent(screen.getByLabelText('Nom complet'), 'focus')).resolves.not.toThrow();
  });
});
