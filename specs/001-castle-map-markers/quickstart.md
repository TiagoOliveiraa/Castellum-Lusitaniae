# Quickstart: verify Castle Map Markers

## Prerequisites

- Node.js 18+, and `npm install` has been run
- No extra packages are needed

## 1. Automated checks (all must pass)

```bash
npm run lint
npm run test
npm run build
```

Expected: the tests listed in [contracts/marker-components.md](./contracts/marker-components.md)
pass:

- `markers.test.ts`
- `useCastleStore.test.ts`
- `CastlePopupContent.test.tsx`
- `CastleMarker.test.tsx`
- `CastleMarkers.test.tsx`

`build` must show no type errors.

## 2. All castles are on the map (User Story 1, SC-001, SC-004)

1. Run `npm run dev` and open http://localhost:5173 in a private window, so you start with no
   saved progress.
2. Expected:
   - 30 markers appear within about 2 s.
   - All of them are grey, because none are visited yet.
   - No broken-image icons appear.
3. Zoom into Castelo de Guimarães (Braga). Expected: the tip of the pin stays on the castle at
   every zoom level.
4. Tap or click a marker. Expected: a popup shows the castle name and "Por visitar".

## 3. Difficulty and conservation are visible (User Story 4)

- Easy castles have the smallest markers and hard castles the largest. The smallest marker is
  still easy to tap in the browser's phone view.
- The one castle in ruins in the dataset uses the ruins artwork.

## 4. Visited state, live and after reopening (User Story 2, SC-003)

1. In the browser console, register a visit:
   `localStorage.setItem('castellum-visits', JSON.stringify({state:{visited:[{castleId:'1',method:'manual',timestamp:Date.now()}]},version:0}))`
   and reload. Expected: Guimarães (id `1`) is gold, the rest are grey, and its popup says
   "Visitado".
2. Live update: once a visit button exists, register a visit while the map is open. Until then,
   you can check this with React DevTools or a temporary call to
   `useVisitStore.getState().visit('2','manual')`. Expected: that marker turns gold in under
   1 s, without a reload.
3. Reload the page. Expected: visited castles are still gold.

## 5. Fallback artwork (FR-011)

In DevTools → Network, block the request pattern `*marker-*.svg` and reload. Expected: every
castle still has a marker, shown with the default Leaflet pin.

## 6. Location is never requested (FR-012)

Open the map in a fresh profile. Expected: no location permission prompt, and no marker uses the
green "nearby" look (that state is deferred).
