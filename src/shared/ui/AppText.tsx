import { Text, type TextProps } from 'react-native';

import { colors, textVariants, type ColorName, type TextVariant } from '@/shared/theme';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: ColorName;
  align?: 'auto' | 'left' | 'center' | 'right';
}

/** Every visible text goes through this component, so it always uses the theme font. */
export function AppText({
  variant = 'body',
  color = 'text',
  align,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      style={[textVariants[variant], { color: colors[color] }, align ? { textAlign: align } : null, style]}
      maxFontSizeMultiplier={1.6}
      {...rest}
    />
  );
}
