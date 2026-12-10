import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react-native';

import { renderWithProviders } from '@/test/renderWithProviders';
import { usePreferencesStore } from '@/store';

import { NotificationPrefsView } from '../components/NotificationPrefsView';

describe('NotificationPrefsView', () => {
  it('SOS is locked on; a switch is saved in the preferences store', async () => {
    usePreferencesStore.getState().resetPreferences();
    await renderWithProviders(<NotificationPrefsView onBack={jest.fn()} />);
    expect(screen.getByText('Alertes SOS · notification et SMS')).toBeTruthy();
    expect(screen.queryByRole('switch', { name: /SOS/ })).toBeNull();

    await fireEvent(screen.getByRole('switch', { name: 'Heures silencieuses' }), 'valueChange', true);
    expect(usePreferencesStore.getState().notifications.quietHours).toBe(true);
  });
});
