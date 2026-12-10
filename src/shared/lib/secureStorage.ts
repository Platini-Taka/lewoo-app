import * as SecureStore from 'expo-secure-store';

/**
 * Encrypted storage (iOS Keychain, Android Keystore) for sensitive values:
 * session token, refresh token. Not used yet: no API in this phase.
 * Never store secrets in AsyncStorage, in code, or in EXPO_PUBLIC_ variables.
 */
export type SecureKey = 'session.accessToken' | 'session.refreshToken';

const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export async function readSecure(key: SecureKey): Promise<string | null> {
  return SecureStore.getItemAsync(key, options);
}

export async function writeSecure(key: SecureKey, value: string): Promise<void> {
  await SecureStore.setItemAsync(key, value, options);
}

export async function deleteSecure(key: SecureKey): Promise<void> {
  await SecureStore.deleteItemAsync(key, options);
}
