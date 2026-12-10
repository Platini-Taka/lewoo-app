import type { StyleProp, ViewStyle } from 'react-native';

/** WGS 84 coordinate, in decimal degrees. */
export interface Coordinate {
  latitude: number;
  longitude: number;
}

/** What the map shows: a centre and a zoom level (web map scale, 0 = world, ~16 = streets). */
export interface Region {
  center: Coordinate;
  zoom: number;
}

export type MarkerTone = 'primary' | 'offline' | 'sos';

export interface MapMarker {
  id: string;
  coordinate: Coordinate;
  /** One letter shown in the pin (child's initial). */
  initial?: string;
  tone?: MarkerTone;
  /** Read by screen readers. Required: a pin is not self-explanatory. */
  accessibilityLabel: string;
  onPress?: () => void;
}

/** safe: green dashed zone; zone: indigo dashed zone; warning: orange; accuracy: GPS accuracy halo. */
export type CircleTone = 'safe' | 'zone' | 'warning' | 'accuracy';

export interface MapCircle {
  id: string;
  center: Coordinate;
  /** Radius in metres (geofence radius, GPS accuracy). */
  radiusMeters: number;
  tone?: CircleTone;
  /** Optional caption drawn under the circle, e.g. "School · safe zone". */
  label?: string;
  accessibilityLabel?: string;
}

export interface MapRoute {
  id: string;
  coordinates: Coordinate[];
  accessibilityLabel?: string;
}

/**
 * The single map interface used by every screen.
 * Today it is drawn by AppMap.placeholder; a real map provider will implement
 * the same props in AppMap.tsx without any screen change.
 */
export interface AppMapProps {
  center: Coordinate;
  zoom: number;
  markers?: MapMarker[];
  circles?: MapCircle[];
  route?: MapRoute;
  /**
   * Called while the user drags the map (the placeholder supports dragging, not zooming).
   * Without it the map does not move. Controlled: pass the new centre back as `center`.
   */
  onRegionChange?: (region: Region) => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

/** Where a map opens when nothing better is known (city centre, Douala). */
export const DEFAULT_MAP_CENTER: Coordinate = { latitude: 4.05, longitude: 9.7 };

/** Safe-zone colours in creation order (mockups: home indigo, school green, then orange). */
export const ZONE_CIRCLE_TONES: readonly CircleTone[] = ['zone', 'safe', 'warning'];
