import type { TextStyle } from 'react-native';

/**
 * Plus Jakarta Sans, loaded in src/app/_layout.tsx.
 * On Android a custom font must be selected by family, never with fontWeight,
 * so each weight is its own family name.
 */
export const fontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const;

export type FontWeightName = keyof typeof fontFamily;

export const textVariants = {
  /** iOS large title. */
  largeTitle: { fontFamily: fontFamily.extraBold, fontSize: 32, lineHeight: 38 },
  /** Android app bar / onboarding title. */
  title: { fontFamily: fontFamily.extraBold, fontSize: 26, lineHeight: 32 },
  headline: { fontFamily: fontFamily.extraBold, fontSize: 20, lineHeight: 26 },
  subtitle: { fontFamily: fontFamily.bold, fontSize: 17, lineHeight: 22 },
  bodyStrong: { fontFamily: fontFamily.bold, fontSize: 15, lineHeight: 20 },
  body: { fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 21 },
  input: { fontFamily: fontFamily.medium, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: fontFamily.bold, fontSize: 14, lineHeight: 19 },
  caption: { fontFamily: fontFamily.semiBold, fontSize: 13, lineHeight: 18 },
  small: { fontFamily: fontFamily.medium, fontSize: 12.5, lineHeight: 17 },
  overline: {
    fontFamily: fontFamily.bold,
    fontSize: 13,
    lineHeight: 18,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  button: { fontFamily: fontFamily.bold, fontSize: 15, lineHeight: 20 },
  /** Compact buttons sharing a row (map quick actions). */
  buttonSmall: { fontFamily: fontFamily.bold, fontSize: 13, lineHeight: 18 },
  tab: { fontFamily: fontFamily.semiBold, fontSize: 11, lineHeight: 14 },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textVariants;
