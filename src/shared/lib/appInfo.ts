import Constants from 'expo-constants';

/** App version from the Expo configuration (app.json "version"). */
export function appVersion(): string {
  return Constants.expoConfig?.version ?? '—';
}
