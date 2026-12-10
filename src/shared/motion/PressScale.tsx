import { View } from 'react-native';

import type { MotionProps } from './types';

export interface PressScaleProps extends MotionProps {
  /** Whether the wrapped control is currently pressed. */
  pressed?: boolean;
  /** Scale applied while pressed. */
  scale?: number;
}

/** Shrinks its content slightly while pressed. No effect yet. */
export function PressScale({ children, style }: PressScaleProps) {
  return <View style={style}>{children}</View>;
}
