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

// Visited takes precedence. The "nearby" branch is added with the location feature (US3).
export function getVisitState(castle: Pick<Castle, 'id'>, visitedIds: ReadonlySet<string>): VisitState {
  return visitedIds.has(castle.id) ? 'visitado' : 'nao-visitado';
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
