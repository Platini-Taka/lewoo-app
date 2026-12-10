/**
 * Real coordinates in Douala, at neighbourhood level only (no street address, no real home).
 * Home: Akwa Nord. School: Bonapriso. Morning trip through Akwa and Bonanjo.
 */
export interface MockPlace {
  lat: number;
  lng: number;
  label: string;
}

export const PLACES = {
  home: { lat: 4.056, lng: 9.703, label: 'Akwa Nord, Douala' },
  akwa: { lat: 4.0495, lng: 9.699, label: 'Akwa, Douala' },
  bonanjo: { lat: 4.042, lng: 9.69, label: 'Bonanjo, Douala' },
  school: { lat: 4.03, lng: 9.695, label: 'Bonapriso, Douala' },
  /** Where Nathan presses SOS in the "sos" scenario. */
  sosSpot: { lat: 4.0482, lng: 9.6975, label: 'Akwa, Douala' },
} as const satisfies Record<string, MockPlace>;
