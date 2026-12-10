import { View } from 'react-native';

import type { MotionProps } from './types';

export interface SlideUpProps extends MotionProps {
  /** Starting offset in px, below the final position. */
  distance?: number;
}

/** Slides its content up (bottom sheets, banners). No effect yet. */
export function SlideUp({ children, style }: SlideUpProps) {
  return <View style={style}>{children}</View>;
}
