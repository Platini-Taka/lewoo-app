import * as SecureStore from 'expo-secure-store';
import type { StateStorage } from 'zustand/middleware';

/**
 * Encrypted storage (iOS Keychain, Android Keystore) for sensitive values.
 * Never store a password here (nor anywhere): only tokens and non-secret state.
 * Never put secrets in AsyncStorage, in code, or in EXPO_PUBLIC_ variables.
 */
export const SECURE_KEYS = ['session.accessToken', 'session.refreshToken', 'auth.state'] as const;
export type SecureKey = (typeof SECURE_KEYS)[number];

export function isSecureKey(name: string): name is SecureKey {
  return SECURE_KEYS.some((key) => key === name);
}

const options: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

/** SecureStore does not exist on web: values then live in memory for the session only. */
const memoryFallback = new Map<SecureKey, string>();
let available: Promise<boolean> | null = null;
function isAvailable(): Promise<boolean> {
  available ??= SecureStore.isAvailableAsync().catch(() => false);
  return available;
}

export async function readSecure(key: SecureKey): Promise<string | null> {
  if (!(await isAvailable())) return memoryFallback.get(key) ?? null;
  return SecureStore.getItemAsync(key, options);
}

export async function writeSecure(key: SecureKey, value: string): Promise<void> {
  if (!(await isAvailable())) {
    memoryFallback.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value, options);
}

export async function deleteSecure(key: SecureKey): Promise<void> {
  if (!(await isAvailable())) {
    memoryFallback.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key, options);
}

/**
 * Storage adapter for Zustand's `persist` middleware. The store `name` must be a SecureKey.
 * SecureStore values are limited to ~2 KB: persist small state only.
 */
export const secureStateStorage: StateStorage<Promise<void>> = {
  getItem: (name) => (isSecureKey(name) ? readSecure(name) : Promise.resolve(null)),
  setItem: (name, value) => (isSecureKey(name) ? writeSecure(name, value) : Promise.resolve()),
  removeItem: (name) => (isSecureKey(name) ? deleteSecure(name) : Promise.resolve()),
};
