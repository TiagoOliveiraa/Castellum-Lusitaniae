import { useMemo } from 'react';
import { useCastleStore } from '../store/useCastleStore';
import type { Castle } from '../store/types';
import { useVisitStore } from '../store/useVisitStore';
import { getVisitState } from '../utils/markers';
import { CastleMarker } from './CastleMarker';

type CastleMarkerListProps = {
  castles: Castle[];
  visitedIds: ReadonlySet<string>;
};

// Pure view: takes its data as props so it can be rendered in tests. See plan.md Complexity
// Tracking: react-dom/server reads the store's initial state, so store wiring is covered by the
// container below and checked in the browser (quickstart.md step 4).
export const CastleMarkerList = ({ castles, visitedIds }: CastleMarkerListProps) => (
  <>
    {castles.map((castle) => (
      <CastleMarker
        key={castle.id}
        castle={castle}
        visitState={getVisitState(castle, visitedIds)}
      />
    ))}
  </>
);

export const CastleMarkers = () => {
  const castles = useCastleStore((state) => state.castles);
  const visited = useVisitStore((state) => state.visited);

  const visitedIds = useMemo(() => new Set(visited.map((visit) => visit.castleId)), [visited]);

  return <CastleMarkerList castles={castles} visitedIds={visitedIds} />;
};
