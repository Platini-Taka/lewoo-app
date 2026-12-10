/**
 * Lewoo palette. Every colour used in the app comes from here.
 * Red (`sos`) is reserved for SOS: use `warning` for ordinary errors.
 */
export const colors = {
  primary: '#4F46E5',
  primaryDark: '#3730A3',
  primaryLight: '#ECEBFF',
  primarySoft: '#F1F0FF',
  primaryDeep: '#312E81',
  onPrimary: '#FFFFFF',
  /** Secondary text on indigo (≥ 4.5:1 on #4F46E5). */
  onPrimarySoft: '#E0E7FF',

  text: '#14183A',
  textSecondary: '#5B6178',
  /** Labels and chip text. */
  textStrong: '#3A3F5C',
  /** Placeholders: ≥ 4.5:1 on every light background, including surfaceSunken. */
  textMuted: '#62677E',

  backgroundIos: '#F4F5FA',
  backgroundAndroid: '#FBFAFF',
  surface: '#FFFFFF',
  surfaceMuted: '#EEF0F6',
  surfaceSunken: '#E6E8F1',
  border: '#DADCE6',
  borderStrong: '#8A8FA6',
  divider: '#EEF0F6',
  handle: '#D5D8E3',

  safe: '#0E9F6E',
  safeText: '#08765A',
  safeBackground: '#E3F6EE',
  safeBright: '#6EE7B7',

  warning: '#B45309',
  warningBackground: '#FFF1E6',

  sos: '#C0281C',
  sosBackground: '#FDE8E6',
  sosBorder: '#E2C2BE',
  /** Darker red: banner inside the SOS header, pressed state. */
  sosDark: '#9E1F15',
  /** Text on the red SOS header (≥ 4.5:1 on #C0281C). */
  onSos: '#FFFFFF',
  onSosMuted: '#FDE8E6',

  /** Second child accent (avatar). */
  accentPeach: '#FFE7E0',
  accentPeachText: '#B3361A',

  /** Welcome illustration. */
  illustrationMint: '#DCFCE7',
  illustrationPeach: '#FFE4DC',
  watchBezel: '#A5B4FC',
  watchHeart: '#FF8A6B',
  /** Text on the dark QR scan frame. */
  scanHint: '#C7D2FE',

  /** Video call (dark full screen). Hang up uses `sos` red. */
  callBackground: '#14183A',
  callVideo: '#2E2A7A',
  callTile: '#2B2F55',
  callTileBorder: '#3F4475',
  callControl: 'rgba(255,255,255,0.14)',
  onCall: '#FFFFFF',
  /** Secondary text on the call screen (≥ 4.5:1 on #14183A). */
  onCallMuted: '#C7D2FE',

  /** Activity histogram: other days (today uses `primary`). */
  chartBarMuted: '#C7C4FF',

  /** Android Material surfaces. */
  androidAppBar: '#F3F2FA',
  androidActivePill: '#E0DEFF',
  androidOnActivePill: '#1E1B4B',
  androidOutline: '#C9CBD8',
  iosTabBarBorder: '#E4E6EF',
  iosTabBar: 'rgba(255,255,255,0.96)',

  /** Map placeholder. */
  mapGround: '#E7ECF3',
  mapStreet: '#FFFFFF',
  mapPark: '#D7EBDD',
  mapBlock: '#DDE6F5',
  mapSafeFill: 'rgba(14,159,110,0.08)',
  mapWarningFill: 'rgba(180,83,9,0.08)',
  mapAccuracyFill: 'rgba(79,70,229,0.14)',
  mapZoneFill: 'rgba(79, 70, 229, 0.08)',
  markerOffline: '#6B7088',

  switchTrackOff: '#C9CBD8',
  shadow: '#14183A',
  overlay: 'rgba(20,24,58,0.4)',
  transparent: 'transparent',
} as const;

export type ColorName = keyof typeof colors;
