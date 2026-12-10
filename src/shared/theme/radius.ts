/** Corner radii. The button radius differs per platform: see platform.ts. */
export const radius = {
  sm: 8,
  md: 12,
  card: 16,
  lg: 20,
  sheet: 22,
  pill: 999,
} as const;

export type RadiusName = keyof typeof radius;
