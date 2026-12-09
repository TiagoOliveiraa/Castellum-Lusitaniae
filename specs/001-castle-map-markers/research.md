# Research: Castle Map Markers

All unknowns from the Technical Context are resolved below.

## R1. Testing components with Vitest only (no new dev dependencies)

- **Decision**: Keep Vitest's `node` environment. Render components with
  `renderToStaticMarkup` from `react-dom/server` and check the HTML string. In tests that render
  Leaflet components, replace `react-leaflet` (and `leaflet`) with lightweight stand-ins via
  `vi.mock`. A `Marker` stand-in renders `<div data-testid="marker" data-lat data-lng
  data-icon-key>` with its children, and a `Popup` stand-in renders its children.
- **Rationale**: The user chose "vitest" with no new packages. Leaflet reads
  `document.documentElement.style` as soon as it is imported (`leaflet-src.esm.js:1929`), so it
  cannot load in `node` and must be replaced. `react-dom` is already a dependency.
- **Alternatives considered**: jsdom + `@testing-library/react` would allow interaction tests,
  but they are new dev dependencies the user did not approve. Vitest browser mode needs
  `@vitest/browser` and Playwright, also new dependencies. Leaving components untested would
  violate Principles I and IV.

## R2. Marker icon type and image-load fallback (FR-011)

- **Decision**: Use `L.divIcon`, whose HTML is a single
  `<img src alt onerror="this.onerror=null;this.src='<fallback>'">`. The fallback is Leaflet's
  bundled default `marker-icon.png`, which `main.tsx` already imports. Cache icons in a `Map` by
  castle id plus `iconKey` (`${conservation}-${visit}-${size}`), at most 90 entries (30 castles ×
  3 visit states). The per-castle key is needed because the icon's alt text embeds the castle
  name; see tasks.md T013.
- **Rationale**: `L.icon` gives no hook for image errors. `divIcon` lets the `<img>` swap itself
  and carry an accessible `alt`. Caching avoids rebuilding icons on every re-render.
- **Alternatives considered**: `L.icon` with an `error` listener attached after the marker is
  added is more fragile. A CSS-only fallback marker would need extra styling.

## R3. Loading the SVG artwork

- **Decision**: `src/utils/markerArtwork.ts` statically imports the nine SVGs
  (`import conservadoVisitado from '../assets/marker-conservado-visitado.svg'`) into a
  `Record<ConservationKey, Record<VisitState, string>>`.
- **Rationale**: The current `iconUrl: /assets/markers/...` points to a folder that doesn't
  exist; the files are in `src/assets/` and `public/` has no `assets/`. Vite imports give
  hashed, always-valid URLs and typed modules through `vite/client`. Under Vitest they resolve to
  path strings, so tests can assert on them.
- **Alternatives considered**: Moving the files to `public/assets/markers/` keeps string paths,
  but typos aren't caught at build time.

## R4. Marker size and anchor (FR-007, FR-008)

- **Decision**: Sizes by difficulty: `fácil` 32×42, `moderado` 40×52, `difícil` 54×70.
  `iconAnchor = [w/2, round(h × 100/104)]`, because the pin's tip is at y=100 of the 104-unit
  viewBox. `popupAnchor = [0, -anchorY]`.
- **Rationale**: The existing smallest size (28 wide) is under 32 px, which is a comfortable tap
  size on a phone, so `fácil` grows to 32×42 with the artwork's 80:104 ratio kept. Anchoring on
  the real tip, not the image's bottom edge, keeps the tip on the castle at every zoom level.
- **Alternatives considered**: Keeping 28×37 is too small to tap reliably. A single size for
  everything would lose the difficulty cue (User Story 4).

## R5. Visit state and the deferred "nearby" state

- **Decision**: `getVisitState(castle, visitedIds, playerLocation?)` returns `'visitado'` if
  visited, otherwise `'nearby'` if a location was given and `distanceInMeters ≤
  NEARBY_DISTANCE_M` (1000), otherwise `'nao-visitado'`. Distance uses the haversine formula.
  `CastleMarkers` passes no location for now.
- **Rationale**: The user deferred User Story 3. The logic and tests are cheap to add now, and
  connecting it later means passing just one prop.
- **Alternatives considered**: Leaving `nearby` out entirely would mean re-testing later. A
  location store was rejected by the user for this feature.

## R6. Loading castles into the store

- **Decision**: `useCastleStore` starts with `castles: castlesData as Castle[]`, imported from
  `src/data/castles.json`. `setCastles` stays.
- **Rationale**: Nothing calls `setCastles` today, so the store is always empty. The data is
  static and bundled, so no async loading is needed. JSON strings like `"Ruína"` are assignable
  to the string enums through the `as Castle[]` assertion without using `any`.
- **Alternatives considered**: Loading in a `useEffect` in `Map.tsx` adds a render with zero
  markers for no benefit. A runtime validator is out of scope for this feature.

## R7. Distinguishing visit states without relying on colour (FR-002, SC-005)

- **Decision**: Keep the existing artwork. Visited is bright gold with a solid flag. Not visited
  is dark grey with the flag at 50% opacity. Nearby is green. The `alt` / `title` text also names
  the state.
- **Rationale**: Visited and not-visited differ strongly in brightness, not just in hue, so they
  remain distinguishable with common colour-vision deficiencies. Nearby isn't shown yet (R5), so
  its contrast with grey is checked when the check-in feature lands.
- **Alternatives considered**: Adding an extra emblem such as a check mark needs new artwork,
  which isn't needed now.
