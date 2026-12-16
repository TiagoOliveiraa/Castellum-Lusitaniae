---

description: "Task list for Castle Map Markers"
---

# Tasks: Castle Map Markers

**Input**: Design documents from `/specs/001-castle-map-markers/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/marker-components.md,
quickstart.md

**Tests**: REQUIRED. Constitution Principle I (TDD, non-negotiable) says every test task comes
before its implementation task. The test must be run and fail for the expected reason before
the implementation task starts.

**Organization**: Tasks are grouped by user story so each can be implemented and tested on its
own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: Which user story the task belongs to (US1–US4)

## Path Conventions

Single project. Source is in `src/`, and tests sit next to their files as `*.test.ts(x)`
(Constitution Principle III). Tests run with Vitest in its `node` environment, with no new
packages ([research.md](./research.md) R1).

## Testing conventions used by all test tasks

- **Rendering components**: use `renderToStaticMarkup` from `react-dom/server` and assert on the
  HTML string.
- **Leaflet stand-ins**: Leaflet cannot be imported in `node` (research R1). Any test that
  renders `CastleMarker` or `CastleMarkers` therefore declares at the top of the file:
  - `vi.mock('react-leaflet', …)`, where `Marker` renders
    `<div data-testid="marker" data-lat={position[0]} data-lng={position[1]} data-icon-key={icon.options.className} title={title}>{children}</div>`
    and `Popup` renders its children;
  - `vi.mock('leaflet', …)`, where `divIcon` returns `{ options }` (its argument).
  Type the stand-ins with explicit prop types; don't use `any` (Principle II).
- **Store state**: before each test, reset stores with
  `useVisitStore.setState({ visited: [] })`.
- **localStorage**: Node has no `window` or `localStorage`. Zustand's `persist` detects this and
  turns persistence off entirely (`ssrSafe` in `zustand/esm/middleware.mjs`), so nothing is
  stored and `store.persist` is undefined. Tests that need persistence stub both
  `vi.stubGlobal('window', { localStorage })` and `vi.stubGlobal('localStorage', …)` before
  dynamically importing the store (corrected during US2; the original note said persist "runs in
  memory", which was wrong).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Record the starting state and make the types needed by everything else available.

- [X] T001 Record the baseline: run `npm run lint`, `npm run test` and `npm run build`, and write
  any failures that already exist (not caused by this feature) under "Baseline" at the end of
  `specs/001-castle-map-markers/tasks.md`.
- [X] T002 Export the `ConservationState` enum in `src/store/types.ts`, and re-export it from
  `src/store/index.ts` (data-model.md Castle.conservationState). Change nothing else in the type.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Pure marker rules and the artwork table that every story's markers depend on
(contracts/marker-components.md).

**⚠️ CRITICAL**: No user story work starts until this phase is complete.

### Tests (write first, confirm they FAIL)

- [X] T003 [P] Write failing tests in `src/utils/markers.test.ts` for:
  - `getConservationKey` mapping all three values (data-model.md ConservationKey,
    Castle.conservationState);
  - `getMarkerSize` returning the three sizes and anchors, with the smallest width ≥ 32
    (data-model.md MarkerSize, Castle.difficulty);
  - `getVisitStateLabel` returning the pt-PT labels (data-model.md "Visit-state labels");
  - `getMarkerSpec` returning `iconKey`, `iconUrl`, `size`, `iconAnchor`, `popupAnchor` and
    `label` as in data-model.md MarkerSpec, for `Castelo de Guimarães` (`moderado`,
    `Conservado`, `visitado`). Expect `label` = `Castelo de Guimarães — Visitado`.
- [X] T004 [P] Write failing tests in `src/utils/markerArtwork.test.ts`: `MARKER_ARTWORK` has all
  9 combinations (data-model.md ConservationKey × VisitState), each a non-empty string, and all
  9 are distinct.

### Implementation

- [X] T005 [P] Create `src/utils/markerArtwork.ts`. It statically imports the nine
  `src/assets/marker-<conservation>-<visit>.svg` files and exports `MARKER_ARTWORK`
  (research R3; data-model.md VisitState, ConservationKey). Run T004 and confirm it passes.
- [X] T006 Create `src/utils/markers.ts` with:
  - the types `VisitState`, `ConservationKey` and `LatLng`;
  - `getConservationKey`, `getMarkerSize`, `getVisitStateLabel` and `getMarkerSpec`, with the
    signatures in contracts/marker-components.md.

  Anchor y must be `Math.round(height * 100 / 104)` (research R4; data-model.md MarkerSize).
  `iconKey` must be `${conservationKey}-${visitState}-${sizeIndex}` (data-model.md
  MarkerSpec.iconKey). No React, Leaflet or storage imports. Run T003 and confirm it passes.
  Depends on T002 and T005.

**Checkpoint**: `npm run test` is green. Marker specs can be computed for any castle.

---

## Phase 3: User Story 1 - See every castle on the map (Priority: P1) 🎯 MVP

**Goal**: One themed marker per castle, at its location. Tapping it shows the name and visit
state.

**Independent Test**: Open the map in a fresh profile. 30 markers appear, the pin tip is on
each castle, and the popup shows the name plus "Por visitar" (quickstart.md step 2).

### Tests for User Story 1 (write first, confirm they FAIL) ⚠️

- [X] T007 [P] [US1] Write a failing test in `src/store/useCastleStore.test.ts`:
  - the initial `castles` has 30 items, with ids equal to those in `src/data/castles.json`;
  - every item has numeric `coordinates.lat` and `coordinates.lng` (data-model.md Castle.id,
    Castle.coordinates).
- [X] T008 [P] [US1] Write a failing test in `src/components/CastlePopupContent.test.tsx`.
  Rendering `name="Castelo de Guimarães"` with `visitState="nao-visitado"` outputs a heading
  containing the name and the text "Por visitar" (data-model.md Castle.name, "Visit-state
  labels").
- [X] T009 [P] [US1] Write a failing test in `src/components/CastleMarker.test.tsx`, using the
  Leaflet stand-ins. Rendering one castle:
  - outputs one `data-testid="marker"` whose `data-lat` / `data-lng` equal
    `castle.coordinates` (data-model.md Castle.coordinates);
  - its `title` equals the `getMarkerSpec` label;
  - it contains the popup content.
  Also assert that the object passed to `divIcon`:
  - has `iconSize`, `iconAnchor` and `popupAnchor` from `getMarkerSpec`
    (data-model.md MarkerSpec);
  - has an `html` containing an `<img>` with `src` = `iconUrl`, `alt` = label, and an `onerror`
    that swaps to the fallback URL (FR-011, research R2).
- [X] T010 [P] [US1] Write a failing test in `src/components/CastleMarkers.test.tsx`, using the
  Leaflet stand-ins and an empty visit store:
  - rendering outputs exactly 30 markers, one per castle id (data-model.md Castle.id);
  - all of them have the `nao-visitado` icon key.

### Implementation for User Story 1

- [X] T011 [US1] In `src/store/useCastleStore.ts`, set the initial `castles` to the
  `src/data/castles.json` list typed as `Castle[]`, without `any`, and keep `setCastles`
  (research R6). Run T007 and confirm it passes.
- [X] T012 [P] [US1] Create `src/components/CastlePopupContent.tsx`, a named-export function
  component with the props from contracts/marker-components.md. Run T008 and confirm it passes.
- [X] T013 [US1] Create `src/components/CastleMarker.tsx`:
  - it builds an `L.divIcon` from `getMarkerSpec`, using `className` = `iconKey`, and caches
    icons in a module-level `Map` keyed by castle id + `iconKey` (the icon's alt text embeds the
    castle name, so a per-`iconKey` cache would show the wrong name; deviation from research R2);
  - the `<img>` gets `onerror` falling back to `leaflet/dist/images/marker-icon.png`
    (research R2);
  - it renders a react-leaflet `Marker` with `title` = label and a `Popup` containing
    `CastlePopupContent`.
  Run T009 and confirm it passes. Depends on T012.
- [X] T014 [US1] Create `src/components/CastleMarkers.tsx`. It reads `castles` from
  `useCastleStore` and renders one `CastleMarker` per castle, keyed by id. For now it passes
  `visitState="nao-visitado"` for every castle (US2 replaces this). Run T010 and confirm it
  passes. Depends on T011 and T013.
- [X] T015 [US1] In `src/pages/Map.tsx`:
  - render `<CastleMarkers />` inside `FullMap`;
  - delete the local `getMarkerIcon`, `MARKER_SIZES` and the `Conservation`, `VisitState` and
    `Difficulty` types (contracts/marker-components.md "Changed modules").
  Run `npm run test` and `npm run build`.

**Checkpoint**: The map shows all 30 castles with correctly anchored, themed markers, and each
popup works. This is a demoable MVP.

---

## Phase 4: User Story 2 - Tell visited from not-yet-visited castles (Priority: P1)

**Goal**: Markers show "visited" from the saved progress and update immediately after a visit.

**Independent Test**: Save a visit for castle `1`. Guimarães is gold and says "Visitado", the
others are grey, and this survives a reload (quickstart.md step 4).

### Tests for User Story 2 (write first, confirm they FAIL) ⚠️

- [X] T016 [P] [US2] Add failing tests to `src/utils/markers.test.ts` for `getVisitState`
  without a location:
  - it returns `visitado` when `castle.id` is in `visitedIds`, and `nao-visitado` otherwise
    (data-model.md VisitState, Visit.castleId);
  - an id in `visitedIds` that matches no castle doesn't affect other castles.
- [X] T017 [P] [US2] Add failing tests to `src/components/CastleMarkers.test.tsx`:
  - with `useVisitStore.getState().visit('1', 'manual')` called before rendering, castle `1`
    has the `visitado` icon key and the other 29 have `nao-visitado`;
  - rendering again after `visit('2', 'manual')` shows castle `2` as `visitado` (FR-005);
  - a visit for an unknown id `'999'` still renders exactly 30 markers.
  - **Deviation (US2):** these tests run on the pure `CastleMarkerList` with explicit visited
    sets, not on the store. `renderToStaticMarkup` reads zustand's initial state
    (`getServerSnapshot`), so a store visit never shows up in server-rendered output. Store
    wiring is covered by the `CastleMarkers` container and checked in the browser
    (quickstart.md step 4).
- [X] T018 [P] [US2] Write a failing test in `src/store/useVisitStore.test.ts`:
  1. stub `localStorage` with an in-memory `Storage`, then `vi.resetModules()`;
  2. dynamically import the store and call `visit('1', 'manual')`;
  3. call `vi.resetModules()`, re-import, and await `useVisitStore.persist.rehydrate()`;
  4. assert `hasVisited('1')` is true.
  This covers User Story 2 acceptance scenario 3. If it passes immediately because
  `useVisitStore` already persists, keep it as a regression test and record that in the task
  note.
  **Task note:** it did not pass immediately. Zustand persist is off unless `window` exists (see
  Testing conventions), so the test first failed with `persist` undefined. After stubbing
  `window` and `localStorage`, it passes against the existing store, so it is a regression test.

### Implementation for User Story 2

- [X] T019 [US2] Add `getVisitState(castle, visitedIds, playerLocation?)` to
  `src/utils/markers.ts`, implementing only the `visitado` / `nao-visitado` branches for now
  (data-model.md VisitState rule steps 1 and 3). Run T016 and confirm it passes.
- [X] T020 [US2] Update `src/components/CastleMarkers.tsx`:
  - select `visited` from `useVisitStore` and build a `Set` of `castleId` (data-model.md
    Visit.castleId), memoised with `useMemo`;
  - pass `getVisitState(castle, visitedIds)` to each `CastleMarker`, with no location
    (research R5).
  Run T017 and confirm it passes. Depends on T019.
  **Implementation note:** the logic is in a new exported `CastleMarkerList` (pure, props-driven),
  which `CastleMarkers` (store-connected) renders. See the T017 deviation above.

**Checkpoint**: Visited castles are gold, update live, and persist across reloads.

---

## Phase 5: User Story 3 - Spot castles that are nearby (Priority: P2) — logic only, connection deferred

**Goal**: The tested "nearby" rule is ready to use once the check-in feature provides the
player's location. In this feature it is **not** connected to the map (plan Summary,
research R5).

**Independent Test**: The `markers.test.ts` nearby cases pass. On the map, no marker is ever
green and no location prompt appears (quickstart.md step 6).

### Tests for User Story 3 (write first, confirm they FAIL) ⚠️

- [X] T021 [P] [US3] Add failing tests to `src/utils/markers.test.ts`:
  - `distanceInMeters` returns 0 for the same point, and about 15.7 km (± 2 %) from
    (41.4478, -8.2902) to (41.5454, -8.4265);
  - `NEARBY_DISTANCE_M === 1000`;
  - `getVisitState` with a location returns `nearby` within 1000 m and `nao-visitado` beyond it;
  - `getVisitState` returns `visitado` when the castle is both visited and nearby (data-model.md
    VisitState rule step 2; FR-003).

### Implementation for User Story 3

- [X] T022 [US3] In `src/utils/markers.ts`:
  - add `NEARBY_DISTANCE_M` and a haversine `distanceInMeters` (Earth radius 6 371 000 m);
  - extend `getVisitState` with the `nearby` branch.
  Leave `CastleMarkers` unchanged so that no location is passed. Run T021 and confirm it passes.

**Checkpoint**: The nearby rule is tested and ready, and the map behaviour is unchanged.

---

## Phase 6: User Story 4 - Read extra castle traits from the marker (Priority: P3)

**Goal**: Conservation state shows through the artwork, and difficulty through the size.

**Independent Test**: The ruins castle uses the ruins artwork, and the easy, moderate and hard
markers have small, medium and large sizes (quickstart.md step 3).

Note: the rules themselves were implemented test-first in Phase 2 (T003 → T006). This phase adds
an end-to-end check on the real dataset. These tests may pass immediately; that is expected and
does not break TDD, because the behaviour under test already has a test that was written first.

### Tests for User Story 4 ⚠️

- [X] T023 [US4] Add tests to `src/components/CastleMarkers.test.tsx`:
  - the castle whose `conservationState` is `Ruína` renders with an icon key starting with
    `ruinas-` (data-model.md Castle.conservationState, ConservationKey);
  - markers for `fácil`, `moderado` and `difícil` castles receive `iconSize` widths 32, 40 and
    54 respectively (data-model.md Castle.difficulty, MarkerSize).

**Checkpoint**: All four stories are covered by tests. US3 is logic only.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Quality gates and final checks across stories.

- [ ] T024 [P] Check that the new files compile under strict mode, even though the project's
  tsconfig doesn't enable it yet (Principle II). Run `npx tsc -p tsconfig.app.json --noEmit
  --strict` and confirm none of the errors are in `src/utils/markers*.ts`,
  `src/utils/markerArtwork*.ts`, `src/components/Castle*.tsx` or `src/store/useCastleStore*.ts`.
  Then grep those files to confirm they contain no `any` and no `!` non-null assertions.
- [ ] T025 [P] Run `npm run format`, and check that `npm run format:check` passes on all files
  touched by this feature.
- [ ] T026 Run `npm run lint`, `npm run test` and `npm run build`. All must pass, apart from any
  baseline failures recorded in T001.
- [ ] T027 Go through `specs/001-castle-map-markers/quickstart.md` steps 2–6 in the browser,
  including the phone view and the blocked `marker-*.svg` fallback. Record the results in the
  task note.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: none.
- **Foundational (Phase 2)**: depends on T002. It blocks every user story.
- **US1 (Phase 3)**: depends on Phase 2.
- **US2 (Phase 4)**: depends on US1's `CastleMarkers` (T014), because it replaces the hard-coded
  `nao-visitado`.
- **US3 (Phase 5)**: depends on T019 (`getVisitState` exists). It is independent of the
  components.
- **US4 (Phase 6)**: depends on T014.
- **Polish (Phase 7)**: depends on all the stories you're delivering.

### Task-level dependencies

- T005 → T006 (the spec builder uses `MARKER_ARTWORK`); T002 → T006.
- T011 → T014; T012 → T013 → T014 → T015.
- T019 → T020; T019 → T022.
- Within each story, the test tasks come before the implementation tasks and must fail first.

### Parallel Opportunities

- T003 and T004 run in parallel, and T005 can run alongside T003.
- T007, T008, T009 and T010 are all in different files and can run in parallel. After them, T011
  and T012 can run in parallel.
- T016, T017 and T018 run in parallel.
- T024 and T025 run in parallel.

Same-file note: T016, T021 and T003 all edit `src/utils/markers.test.ts`, and T017 and T023 both
edit `CastleMarkers.test.tsx`. Run them one after another when they share a file.

---

## Parallel Example: User Story 1

```bash
# Write all failing tests for US1 together:
Task: "T007 useCastleStore initial castles test in src/store/useCastleStore.test.ts"
Task: "T008 CastlePopupContent render test in src/components/CastlePopupContent.test.tsx"
Task: "T009 CastleMarker render/divIcon test in src/components/CastleMarker.test.tsx"
Task: "T010 CastleMarkers renders 30 markers test in src/components/CastleMarkers.test.tsx"

# Then implement the independent pieces together:
Task: "T011 load castles.json in src/store/useCastleStore.ts"
Task: "T012 CastlePopupContent in src/components/CastlePopupContent.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 only)

1. Phase 1 (T001–T002), then Phase 2 (T003–T006).
2. Phase 3 (T007–T015).
3. **Stop and validate** with quickstart.md step 2. All castles are visible with themed markers
   and popups.

### Incremental Delivery

1. MVP (US1). Then US2, which completes what the user asked for: identifying castles and their
   visit state.
2. US3 adds the tested nearby logic, with no visible change.
3. US4 adds end-to-end checks of the conservation and difficulty cues.
4. Finish with Polish.

---

## Notes

- Every test task must be run and seen failing before its implementation task (Principle I).
- Don't add packages (Principle V). If a task seems to need one, stop and ask.
- Don't connect the player location to the map in this feature (deferred User Story 3).
- Commit after each green checkpoint.

## Baseline

Recorded by T001 (before any change):

- `npm run lint`: FAIL. `src/pages/Map.tsx:153` `'getMarkerIcon' is assigned a value but never used`. Resolved by T015.
- `npm run build`: FAIL. `src/pages/Map.tsx(153,7): TS6133 'getMarkerIcon' is declared but its value is never read`. Resolved by T015.
- `npm run test`: PASS, 7 tests (existing `src/utils/xp.test.ts`).

## Phase 8: Convergence

Appended by `/speckit-converge` (checked against spec.md, plan.md, tasks.md and constitution v1.2.0).
Ordered by severity.

- [X] T028 Apply `.claude/skills/design-taste-frontend/SKILL.md` to the marker popup and marker styling in `src/components/CastlePopupContent.tsx` and `src/components/CastleMarker.tsx`: replace Leaflet's default white popup with the dark-and-gold medieval palette used by the map controls in `src/pages/Map.tsx`, and record each skill rule that does not fit an in-map popup as a deviation in `specs/001-castle-map-markers/plan.md` Complexity Tracking per Constitution VII; FR-010 (contradicts)
- [X] T029 Update `specs/001-castle-map-markers/research.md` R2 so the icon cache is keyed by castle id plus `iconKey`, matching the deviation recorded in T013 and implemented in `src/components/CastleMarker.tsx`; plan: R2 (contradicts)
- [X] T030 Remove the `console.log` click handler on the Portugal guard in `src/pages/Map.tsx` (line 160), or document why it stays; spec scope: none of FR-001 to FR-012 (unrequested)

## Phase 9: Convergence

Appended by `/speckit-converge` (checked against spec.md, plan.md, tasks.md and constitution v1.2.0).
Ordered by severity.

- [ ] T031 Run `npx prettier --write` on the feature's touched files (`src/components/CastleMarker.tsx`, `src/components/CastleMarkers.tsx`, `src/components/CastlePopupContent.tsx`, their three `*.test.tsx` files, `src/utils/markers.test.ts`, `src/store/types.ts`, `src/index.css` and `src/pages/Map.tsx`), then confirm `npm run format:check` passes for them and `npm run test` stays green; T025 (Constitution Quality Gates, format:check SHOULD pass) (partial)
- [ ] T032 Make the popup chrome colours in `src/index.css` (`.castellum-popup`) come from `POPUP_PALETTE` in `src/utils/mapPalette.ts`, or record the duplicated values in `specs/001-castle-map-markers/plan.md` Complexity Tracking, so the contrast test covers the colours actually rendered; FR-010 and T028 (partial)
