import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import type { MotionProps } from './types';

export interface HeartBeatProps extends MotionProps {
  /** Beats only while active. */
  active?: boolean;
  /** Largest scale of the beat (1.04 = +4 %). */
  scale?: number;
}

/**
 * Slow beat: the content grows from 1 to `scale` and back, again and again (health heart).
 * Static when the system setting "Reduce motion" is on.
 */
export function HeartBeat({ children, style, active = true, scale = 1.04, duration = 1600 }: HeartBeatProps) {
  const reducedMotion = useReducedMotion();
  const size = useSharedValue(1);

  useEffect(() => {
    if (!active || reducedMotion) {
      cancelAnimation(size);
      size.set(1);
      return;
    }
    size.set(withRepeat(withTiming(scale, { duration: duration / 2, easing: Easing.inOut(Easing.quad) }), -1, true));
    return () => cancelAnimation(size);
  }, [active, reducedMotion, scale, duration, size]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: size.get() }] }));

  return <Animated.View style={[style, animatedStyle]}>{children}</Animated.View>;
}
