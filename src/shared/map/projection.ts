import type { Coordinate } from './types';

const EARTH_CIRCUMFERENCE_M = 40_075_016.686;
const TILE_SIZE_PX = 256;
const METERS_PER_DEGREE_LAT = 110_574;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Ground resolution of a web map at this latitude and zoom. */
export function metersPerPixel(latitude: number, zoom: number): number {
  return (EARTH_CIRCUMFERENCE_M * Math.cos(toRadians(latitude))) / (TILE_SIZE_PX * 2 ** zoom);
}

export interface ScreenPoint {
  x: number;
  y: number;
}

/**
 * Projects a coordinate onto a view of `width` × `height` px centred on `center`.
 * Equirectangular approximation: precise enough at city scale.
 */
export function project(
  point: Coordinate,
  center: Coordinate,
  zoom: number,
  width: number,
  height: number,
): ScreenPoint {
  const mpp = metersPerPixel(center.latitude, zoom);
  const metersPerDegreeLon = METERS_PER_DEGREE_LAT * Math.cos(toRadians(center.latitude));
  const dx = ((point.longitude - center.longitude) * metersPerDegreeLon) / mpp;
  const dy = ((point.latitude - center.latitude) * METERS_PER_DEGREE_LAT) / mpp;
  return { x: width / 2 + dx, y: height / 2 - dy };
}

export function metersToPixels(meters: number, latitude: number, zoom: number): number {
  return meters / metersPerPixel(latitude, zoom);
}

/** Centre after dragging the map by (dx, dy) pixels: the ground follows the finger. */
export function panCenter(center: Coordinate, dxPx: number, dyPx: number, zoom: number): Coordinate {
  const mpp = metersPerPixel(center.latitude, zoom);
  const metersPerDegreeLon = METERS_PER_DEGREE_LAT * Math.cos(toRadians(center.latitude));
  return {
    latitude: center.latitude + (dyPx * mpp) / METERS_PER_DEGREE_LAT,
    longitude: center.longitude - (dxPx * mpp) / metersPerDegreeLon,
  };
}

/** Centre and zoom showing every coordinate in a view of about `width` × `height` px. */
export function fitRegion(
  coordinates: readonly Coordinate[],
  width: number,
  height: number,
  paddingPx = 48,
): { center: Coordinate; zoom: number } {
  if (coordinates.length === 0) return { center: { latitude: 0, longitude: 0 }, zoom: 2 };
  const lats = coordinates.map((point) => point.latitude);
  const lngs = coordinates.map((point) => point.longitude);
  const center = {
    latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
    longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
  };
  const metersPerDegreeLon = METERS_PER_DEGREE_LAT * Math.cos(toRadians(center.latitude));
  const spanX = (Math.max(...lngs) - Math.min(...lngs)) * metersPerDegreeLon;
  const spanY = (Math.max(...lats) - Math.min(...lats)) * METERS_PER_DEGREE_LAT;
  // Metres per pixel needed so the span fits inside the padded view.
  const needed = Math.max(spanX / Math.max(1, width - paddingPx * 2), spanY / Math.max(1, height - paddingPx * 2), 0.5);
  const zoom = Math.log2((EARTH_CIRCUMFERENCE_M * Math.cos(toRadians(center.latitude))) / (TILE_SIZE_PX * needed));
  return { center, zoom: Math.min(18, Math.max(2, zoom)) };
}
