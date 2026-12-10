import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

/**
 * Long press on its content opens the hidden developer menu (/dev).
 * Outside development it renders its content untouched.
 */
export function DevMenuTrigger({ children, fill = true }: { children: ReactNode; fill?: boolean }) {
  if (!__DEV__) return <>{children}</>;
  return (
    <Pressable onLongPress={() => router.push('/dev')} delayLongPress={600} accessible={false} style={fill ? styles.fill : null}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
