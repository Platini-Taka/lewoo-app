/** 4-point spacing scale. */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export type SpacingName = keyof typeof spacing;

/** Minimum touch target (Apple HIG 44 pt; Material asks 48 dp, see platform.ts). */
export const touchTarget = 44;
