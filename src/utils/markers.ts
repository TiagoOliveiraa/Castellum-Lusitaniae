import type { Castle } from '../store/types';
import { ConservationState } from '../store/types';
import { MARKER_ARTWORK, type ConservationKey, type VisitState } from './markerArtwork';

export type { ConservationKey, VisitState } from './markerArtwork';

export type MarkerSpec = {
  iconKey: string;
  iconUrl: string;
  size: [number, number];
  iconAnchor: [number, number];
  popupAnchor: [number, number];
  label: string;
};

type Difficulty = Castle['difficulty'];

// Artwork viewBox is 80×104; the pin's tip is at y = 100.
const PIN_TIP_Y = 100;
const VIEWBOX_HEIGHT = 104;

const MARKER_SIZE_BY_DIFFICULTY: Record<Difficulty, { index: number; size: [number, number] }> = {
  fácil: { index: 1, size: [32, 42] },
  moderado: { index: 2, size: [40, 52] },
  difícil: { index: 3, size: [54, 70] },
};

const VISIT_STATE_LABEL: Record<VisitState, string> = {
  visitado: 'Visitado',
  nearby: 'Perto de ti',
  'nao-visitado': 'Por visitar',
};

export function getConservationKey(state: ConservationState): ConservationKey {
  switch (state) {
    case ConservationState.Conservado:
      return 'conservado';
    case ConservationState.Degradado:
      return 'degradado';
    case ConservationState.Ruina:
      return 'ruinas';
  }
}

export function getMarkerSize(difficulty: Difficulty): {
  size: [number, number];
  iconAnchor: [number, number];
  popupAnchor: [number, number];
} {
  const [width, height] = MARKER_SIZE_BY_DIFFICULTY[difficulty].size;
  const anchorY = Math.round((height * PIN_TIP_Y) / VIEWBOX_HEIGHT);
  return {
    size: [width, height],
    iconAnchor: [width / 2, anchorY],
    popupAnchor: [0, -anchorY],
  };
}

export type LatLng = { lat: number; lng: number };

export const NEARBY_DISTANCE_M = 1000;

const EARTH_RADIUS_M = 6_371_000;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

// Haversine great-circle distance in metres.
export function distanceInMeters(a: LatLng, b: LatLng): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Priority: visited > nearby > not visited. "Nearby" needs a player location; without one
// (the current map, see plan.md) a castle is never nearby.
export function getVisitState(
  castle: Pick<Castle, 'id' | 'coordinates'>,
  visitedIds: ReadonlySet<string>,
  playerLocation?: LatLng
): VisitState {
  if (visitedIds.has(castle.id)) return 'visitado';
  if (playerLocation && distanceInMeters(castle.coordinates, playerLocation) <= NEARBY_DISTANCE_M) {
    return 'nearby';
  }
  return 'nao-visitado';
}

export function getVisitStateLabel(state: VisitState): string {
  return VISIT_STATE_LABEL[state];
}

export function getMarkerSpec(castle: Castle, visitState: VisitState): MarkerSpec {
  const conservationKey = getConservationKey(castle.conservationState);
  const { index } = MARKER_SIZE_BY_DIFFICULTY[castle.difficulty];
  const { size, iconAnchor, popupAnchor } = getMarkerSize(castle.difficulty);

  return {
    iconKey: `${conservationKey}-${visitState}-${index}`,
    iconUrl: MARKER_ARTWORK[conservationKey][visitState],
    size,
    iconAnchor,
    popupAnchor,
    label: `${castle.name} — ${getVisitStateLabel(visitState)}`,
  };
}
