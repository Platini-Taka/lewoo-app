import { View } from 'react-native';

import type { MotionProps } from './types';

export interface PulseProps extends MotionProps {
  /** Pulses only while active (live marker, SOS). */
  active?: boolean;
}

/** Repeating pulse around its content. No effect yet. */
export function Pulse({ children, style }: PulseProps) {
  return <View style={style}>{children}</View>;
}
