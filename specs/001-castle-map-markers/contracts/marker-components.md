# Contract: Marker utilities and components

These are the interfaces this feature exposes to the rest of the app. Tests are written against
them first (Principle I). The types refer to [data-model.md](../data-model.md).

## `src/utils/markers.ts` (pure, no React / Leaflet / storage)

```ts
export type VisitState = 'visitado' | 'nearby' | 'nao-visitado';
export type ConservationKey = 'conservado' | 'degradado' | 'ruinas';
export type LatLng = { lat: number; lng: number };

export const NEARBY_DISTANCE_M = 1000;

export function distanceInMeters(a: LatLng, b: LatLng): number;
export function getVisitState(
  castle: Pick<Castle, 'id' | 'coordinates'>,
  visitedIds: ReadonlySet<string>,
  playerLocation?: LatLng
): VisitState;
export function getConservationKey(state: ConservationState): ConservationKey;
export function getMarkerSize(difficulty: Castle['difficulty']): {
  size: [number, number];
  iconAnchor: [number, number];
  popupAnchor: [number, number];
};
export function getVisitStateLabel(state: VisitState): string; // pt-PT
export function getMarkerSpec(castle: Castle, visitState: VisitState): MarkerSpec;
```

Behaviour each function guarantees (each line becomes a test):

- `distanceInMeters` returns 0 for the same point. From Castelo de Guimarães (41.4478, -8.2902)
  to Braga city centre (41.5454, -8.4265) it returns about 15.7 km (± 2 %).
- `getVisitState`:
  - returns `visitado` when the castle id is in `visitedIds`, even if a location within range is
    given;
  - returns `nearby` when the location is ≤ 1000 m away and the castle isn't visited;
  - returns `nao-visitado` when no location is given, or the location is > 1000 m away.
- `getConservationKey` maps all three enum values as in the data model.
- `getMarkerSize` returns the three sizes and anchors from the data model, and the smallest
  width is ≥ 32.
- `getMarkerSpec` combines the above. Its `iconUrl` is the artwork for that conservation and
  visit state, and its `label` is `<name> — <label>`.

## `src/utils/markerArtwork.ts`

```ts
export const MARKER_ARTWORK: Record<ConservationKey, Record<VisitState, string>>;
```

It contains all 9 combinations, each with a non-empty URL.

## Components (`src/components/`)

### `CastleMarkers` (no props)

- Reads `castles` from `useCastleStore` and `visited` from `useVisitStore`.
- Renders exactly one `CastleMarker` per castle, keyed by `castle.id`. It passes no player
  location yet (R5).
- When the store's visits change, it renders again with the new state.

### `CastleMarker`

```ts
type CastleMarkerProps = { castle: Castle; visitState: VisitState };
```

- Renders a react-leaflet `Marker` at `castle.coordinates`, using a cached `L.divIcon` built from
  `getMarkerSpec`.
- The icon's `<img>` has `alt` = spec label and an `onerror` fallback to Leaflet's default
  marker image.
- The marker's `title` is the spec label.
- It contains a `Popup` that renders `CastlePopupContent`.

### `CastlePopupContent`

```ts
type CastlePopupContentProps = { name: string; visitState: VisitState };
```

- Renders the castle name as a heading and the pt-PT visit-state label.
- Has no Leaflet dependency, so it can be rendered in tests without any stand-ins.

## Changed modules

- `useCastleStore`: its initial `castles` is the full `castles.json` list (30 items).
- `Map.tsx`: renders `<CastleMarkers />` inside `FullMap`. The local `getMarkerIcon`,
  `MARKER_SIZES` and the `Conservation`, `VisitState` and `Difficulty` types are removed.
