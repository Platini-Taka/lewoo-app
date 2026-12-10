import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

/**
 * Long press on its content opens the hidden developer menu (/dev).
 * Outside development it renders its content untouched.
 */
export function DevMenuTrigger({ children }: { children: ReactNode }) {
  if (!__DEV__) return <>{children}</>;
  return (
    <Pressable onLongPress={() => router.push('/dev')} delayLongPress={600} accessible={false} style={styles.fill}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
