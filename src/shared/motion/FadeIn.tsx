import { View } from 'react-native';

import type { MotionProps } from './types';

/** Fades its content in. No effect yet: renders the content as is. */
export function FadeIn({ children, style }: MotionProps) {
  return <View style={style}>{children}</View>;
}
