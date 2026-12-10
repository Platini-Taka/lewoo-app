import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStateStorage } from '@/shared/lib/secureStorage';

/** Notification choices. SOS alerts are not here: they are always on and cannot be switched off. */
export interface NotificationPreferences {
  zones: boolean;
  lowBattery: boolean;
  offline: boolean;
  messages: boolean;
  /** 22:00–06:00, except SOS. */
  quietHours: boolean;
  /** SMS when the push notification cannot be delivered. */
  smsFallback: boolean;
  /** Daily summary at 19:00. */
  eveningSummary: boolean;
}

export type NotificationPreference = keyof NotificationPreferences;
export type LocationRetentionDays = 7 | 30 | 90;

interface PreferencesState {
  notifications: NotificationPreferences;
  locationRetentionDays: LocationRetentionDays;
  setNotification: (key: NotificationPreference, value: boolean) => void;
  setLocationRetention: (days: LocationRetentionDays) => void;
  /** Sign-out / account deletion: back to defaults. */
  resetPreferences: () => void;
}

export const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  zones: true,
  lowBattery: true,
  offline: true,
  messages: true,
  quietHours: false,
  smsFallback: true,
  eveningSummary: false,
};

const DEFAULTS = { notifications: DEFAULT_NOTIFICATIONS, locationRetentionDays: 30 as LocationRetentionDays };

/** Account preferences kept on the phone across restarts (encrypted storage, as the session). */
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setNotification: (key, value) => set((state) => ({ notifications: { ...state.notifications, [key]: value } })),
      setLocationRetention: (locationRetentionDays) => set({ locationRetentionDays }),
      resetPreferences: () => set(DEFAULTS),
    }),
    {
      name: 'preferences.state',
      version: 1,
      storage: createJSONStorage(() => secureStateStorage),
      partialize: ({ notifications, locationRetentionDays }) => ({ notifications, locationRetentionDays }),
    },
  ),
);
