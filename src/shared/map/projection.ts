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
