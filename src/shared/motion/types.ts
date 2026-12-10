import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

/**
 * Shared props of the motion wrappers. Today they only render their content;
 * the props are already part of the API so that screens never change when
 * real animations (react-native-reanimated) are plugged in here.
 */
export interface MotionProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Delay before the animation starts, in ms. */
  delay?: number;
  /** Duration of the animation, in ms. */
  duration?: number;
}
