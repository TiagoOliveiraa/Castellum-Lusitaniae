import type { LatLngTuple } from 'leaflet';
import outlineData from '../data/portugalOutline.json';

export const PORTUGAL_OUTLINE = outlineData.outline as LatLngTuple[];

export const PORTUGAL_WATERLINES = outlineData.waterlines as LatLngTuple[][];

const WORLD: LatLngTuple[] = [
  [-85, -180],
  [-85, 180],
  [85, 180],
  [85, -180],
];

export const PORTUGAL_MASK: LatLngTuple[][] = [WORLD, PORTUGAL_OUTLINE];

export const PORTUGAL_BOUNDS: [LatLngTuple, LatLngTuple] = [
  [35.9, -20],
  [43.2, 5],
];

export function isInPortugal(lat: number, lng: number): boolean {
  let inside = false;
  for (let i = 0, j = PORTUGAL_OUTLINE.length - 1; i < PORTUGAL_OUTLINE.length; j = i++) {
    const [yi, xi] = PORTUGAL_OUTLINE[i];
    const [yj, xj] = PORTUGAL_OUTLINE[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}
