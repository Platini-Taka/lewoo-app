/*
 * Jest: reanimated runs animations on a native UI thread that does not exist in tests, and its
 * own mock needs that thread too in this version. This small stand-in covers what shared/motion
 * uses: everything renders at once, as with "Reduce motion".
 */
import { jest } from '@jest/globals';

jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  const same = <T>(value: T) => value;
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: () => true,
    useSharedValue: <T>(initial: T) => {
      let current = initial;
      return { get: () => current, set: (next: T) => (current = next) };
    },
    useAnimatedStyle: <T>(style: () => T) => style(),
    withTiming: same,
    withRepeat: same,
    withDelay: (_delay: number, animation: unknown) => animation,
    cancelAnimation: () => undefined,
    Easing: { inOut: same, out: same, quad: same, cubic: same },
  };
});
