# Data Model: Castle Map Markers

This feature adds no persisted data. It reads two existing entities and derives the marker's
look from them.

## Existing entities (read-only here)

### Castle (`src/store/types.ts`)

| Field | Used for |
|---|---|
| `id` | Marker key; matched against `Visit.castleId` |
| `name` | Popup title, `alt` / `title` text |
| `coordinates.lat`, `coordinates.lng` | Marker position |
| `conservationState` (`ConservationState`: `Conservado` / `Degradado` / `Ruína`) | Artwork choice |
| `difficulty` (`fácil` / `moderado` / `difícil`) | Marker size |

Change: `ConservationState` becomes an exported enum, so utils can map it.

Source: `src/data/castles.json` (30 entries), loaded as the initial state of `useCastleStore`.

### Visit (`src/store/types.ts`, persisted as `castellum-visits`)

| Field | Used for |
|---|---|
| `castleId` | Builds the set of visited castle ids |

Visits whose `castleId` matches no castle are ignored (spec edge case); they simply match no
marker.

## Derived values (not stored)

### VisitState

`'visitado' | 'nearby' | 'nao-visitado'`. The string values match the artwork file names.

Rule, in priority order:

1. If `castle.id` is in the visited ids, the state is `visitado`.
2. Otherwise, if a player location is given and the distance to the castle is ≤ 1000 m, the
   state is `nearby`.
3. Otherwise, the state is `nao-visitado`.

How the state changes: `nao-visitado` → `visitado` when a visit is registered. While the
location is deferred, `nearby` can't occur in the app. Once location is connected, `nearby` →
`visitado` on visit, and `nao-visitado` ↔ `nearby` as the player moves in or out of range. A
visit is never undone in this feature.

### ConservationKey

| `ConservationState` | Key (file name part) |
|---|---|
| `Conservado` | `conservado` |
| `Degradado` | `degradado` |
| `Ruína` | `ruinas` |

### MarkerSize (by difficulty)

| Difficulty | Width × Height (px) | Icon anchor | Popup anchor |
|---|---|---|---|
| `fácil` | 32 × 42 | [16, 40] | [0, -40] |
| `moderado` | 40 × 52 | [20, 50] | [0, -50] |
| `difícil` | 54 × 70 | [27, 67] | [0, -67] |

Anchor y = `round(height × 100 / 104)`, which is the pin's tip in the artwork.

### MarkerSpec

The result of `getMarkerSpec(castle, visitState)`:

| Field | Example |
|---|---|
| `iconKey` | `conservado-visitado-2`, used as the icon cache key |
| `iconUrl` | Vite URL of `marker-conservado-visitado.svg` |
| `size` | `[40, 52]` |
| `iconAnchor` | `[20, 50]` |
| `popupAnchor` | `[0, -50]` |
| `label` | `Castelo de Guimarães — Visitado` |

### Visit-state labels (pt-PT)

| VisitState | Label |
|---|---|
| `visitado` | Visitado |
| `nearby` | Perto de ti |
| `nao-visitado` | Por visitar |
