import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { colors, type ColorName } from '@/shared/theme';

/** The app uses one line-icon set: Ionicons (outline variants). */
export type IconName = ComponentProps<typeof Ionicons>['name'];

export interface IconProps {
  name: IconName;
  size?: number;
  color?: ColorName;
}

/** Decorative icon: hidden from screen readers. Label the control that holds it. */
export function Icon({ name, size = 22, color = 'text' }: IconProps) {
  return (
    <Ionicons
      name={name}
      size={size}
      color={colors[color]}
      accessible={false}
      importantForAccessibility="no"
    />
  );
}
