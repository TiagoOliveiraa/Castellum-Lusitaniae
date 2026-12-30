# Implementation Plan: Castle Map Markers

**Branch**: `001-castle-map-markers` | **Date**: 2026-11-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-castle-map-markers/spec.md`

## Summary

Show one themed marker per castle on the map. Each marker shows the castle's visit state, its
conservation state (through its artwork) and its difficulty (through its size). Tapping a marker
shows the castle name and visit state.

The work, in short:
- Load the 30 castles from `src/data/castles.json` into `useCastleStore`. Nothing loads them
  today.
- Work out each marker's look in pure, test-first functions in `src/utils/markers.ts`.
- Draw the markers with a few small components in `src/components/`.
- Read visits live from `useVisitStore`.
- Import the nine existing SVGs through Vite. This fixes the broken `/assets/markers/` path.

Decision for this plan: **"nearby" (User Story 3) is deferred.** The visit-state logic accepts
an optional player location and is fully tested, but the map passes no location until the
check-in feature provides one. Until then, markers show only "visited" and "not visited".

Testing uses **Vitest only, with no new dependencies**. Components are rendered to HTML strings
with `react-dom/server`, and Leaflet is replaced with a stand-in in those tests (see
[research.md](./research.md) R1).

## Technical Context

**Language/Version**: TypeScript ~6.0, React 19.2 (installed; the constitution's
TODO(REACT_VERSION) is still open)

**Primary Dependencies**: react-leaflet 5 / Leaflet 1.9, Zustand 5 (with `persist`),
styled-components 6. No dependencies added.

**Storage**: Visits come from the existing `castellum-visits` localStorage entry via
`useVisitStore`. This feature doesn't change its shape. The castle list is static JSON bundled
with the app.

**Testing**: Vitest 4, test environment `node`. Component tests render with
`react-dom/server`'s `renderToStaticMarkup` and replace `leaflet` / `react-leaflet` with
stand-ins via `vi.mock`.

**Target Platform**: Modern mobile and desktop browsers

**Project Type**: Single-page web app (client-only)

**Performance Goals**: All 30 markers visible within 2 s of opening the map (SC-004). A marker
updates in under 1 s after a visit is registered (SC-003).

**Constraints**: No runtime dependencies. No location prompt (FR-012). Markers must be
tappable on a phone (FR-007). Marker text in pt-PT.

**Scale/Scope**: 30 castles, 9 marker artworks (3 conservation states × 3 visit states), and 3
sizes, so at most 27 distinct icons.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | How this plan complies |
|---|---|---|
| I. TDD (non-negotiable) | PASS | Every util and component in this plan gets its failing test before its code. Test tasks come before implementation tasks in `tasks.md`. All of it runs on Vitest only (R1). |
| II. Strict TypeScript | PASS with a note | New code uses no `any` and no non-null `!`. Leaflet stand-ins are typed with `vi.mocked` / explicit props. Strict mode is still off in the tsconfig files (a recorded deviation), so new code must be written to compile under `strict` anyway. |
| III. Functional components & conventions | PASS | Function components with named exports, `PascalCase.tsx` in `src/components/`, `camelCase.ts` in `src/utils/`, and tests placed next to the code they test. |
| IV. Every new component/hook is tested | PASS | `CastleMarkers`, `CastleMarker` and `CastlePopupContent` each get a `.test.tsx`. No new hooks. |
| V. No new dependencies | PASS | Zero packages added. `react-dom/server` and `vitest` are already installed. |
| VI. No secrets | PASS | No keys or credentials involved. |

**Gate result: PASS.** No violations to justify.

**Post-design re-check (after Phase 1): PASS.** The design adds no packages. All logic is in
pure tested functions, and each new component has a test.

## Project Structure

### Documentation (this feature)

```text
specs/001-castle-map-markers/
├── plan.md              # This file
├── research.md          # Phase 0 decisions
├── data-model.md        # Entities, derived marker state, mappings
├── quickstart.md        # How to verify the feature
├── contracts/
│   └── marker-components.md   # Public functions and component props
└── tasks.md             # Created later by /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── assets/
│   └── marker-<conservation>-<visit>.svg   # existing 9 artworks, now imported via Vite
├── components/
│   ├── CastleMarkers.tsx            # NEW: reads stores, renders one CastleMarker per castle
│   ├── CastleMarkers.test.tsx       # NEW
│   ├── CastleMarker.tsx             # NEW: one Leaflet marker (divIcon + fallback) + Popup
│   ├── CastleMarker.test.tsx        # NEW
│   ├── CastlePopupContent.tsx       # NEW: castle name + pt-PT visit-state label
│   └── CastlePopupContent.test.tsx  # NEW
├── pages/
│   └── Map.tsx                      # CHANGED: renders <CastleMarkers />, old getMarkerIcon removed
├── store/
│   ├── types.ts                     # CHANGED: export ConservationState
│   ├── useCastleStore.ts            # CHANGED: initial castles loaded from castles.json
│   └── useCastleStore.test.ts       # NEW
└── utils/
    ├── markers.ts                   # NEW: visit state, distance, keys, sizes, marker spec
    ├── markers.test.ts              # NEW
    └── markerArtwork.ts             # NEW: Vite-imported SVG URLs keyed by conservation+visit
```

**Structure Decision**: Single project, using the folders that already exist. Pure rules go in
`src/utils/`. Leaflet-specific code is confined to `CastleMarker.tsx`, so that the only file that
needs Leaflet replaced in tests is the component test. `CastleMarkers.test.tsx` also replaces
`react-leaflet`, because rendering it renders `CastleMarker`.

## Complexity Tracking

No constitution violations, so nothing to justify.

**Constitution VII (design-taste-frontend) deviations.** The skill is written for company
websites. Its page-level rules do not fit an in-map marker popup, so they are recorded here
instead of applied (Principle VII: deviations go in this section).

| Skill rule | Applied to the popup? | Why not |
|---|---|---|
| Text contrast | Yes: 4.5:1 WCAG AA, checked in `CastlePopupContent.test.tsx` | — |
| No violet or lavender | Yes: palette is gold on dark brown (`src/utils/mapPalette.ts`) | — |
| One heading scale, no captions | Yes: one `h3` and one line of text, no captions | — |
| Hero, sections, one section per screen, equal edges | No | Page layout rules; the popup is a single small card. |
| Real photographs, full-colour icons, shader scenes | No | No imagery in the popup; the marker artwork is the existing project asset. |
| Hover lift, photo zoom, dealt moments, motion layer | No | The popup has no linked cards or photos. Leaflet's own close button is unchanged. |
| Font loading | No | Uses the system `Georgia, serif` stack; no new font is loaded, avoiding a new dependency. |
| Tap size 44px | No | The popup has no controls of its own; the marker tap target is the existing marker size. |

Known risk: component tests check what is rendered, not interaction. Live updates after a visit
are checked by rendering again after updating the store; the actual re-render in the browser is
checked manually ([quickstart.md](./quickstart.md) step 4).
