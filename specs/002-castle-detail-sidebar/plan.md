# Implementation Plan: Castle Detail Sidebar

**Branch**: `002-castle-detail-sidebar` | **Date**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-castle-detail-sidebar/spec.md`

## Summary

Clicking a castle marker opens a detail panel. On a desktop (768 px and wider) it slides in from
the right, 400 px wide, and the map pans so the castle stays visible. On a phone it slides up as a
bottom sheet. The panel shows the castle's image, name, district, period and conservation badges,
a live Open/Closed status with the closing or next-opening time, today's hours, the description,
curiosities, difficulty, visit time, XP (existing `calculateXp` rule), a check-in placeholder, and
the website link when one exists.

The work, in short:
- A non-persisted selection store (`useCastleSelectionStore`) shared by markers, panel and map.
- Opening-hours rules in a pure, tested module (`src/utils/openingHours.ts`), using the device's
  local time.
- Layout rules (phone breakpoint, map padding) in pure functions, with a `useIsPhone` hook.
- Small presentational components in `src/components/`, with the container wired to the stores.
- A shared contrast helper, extracted from the existing popup test and reused by the new palette
  test.

Testing uses **Vitest only, with no new dependencies**, following feature 001 (research.md R1).

## Technical Context

**Language/Version**: TypeScript ~6.0; React 19.2.5 (installed in package.json)

**Primary Dependencies**: react-leaflet 5 / Leaflet 1.9.4 (map centring via `panInside`),
Zustand 5, styled-components 6.4.1 (panel and animation), lucide-react (`ScrollText`, `X`).
No dependencies added.

**Storage**: None new. The selection is in memory only. Visits are read from `useVisitStore`
(`castellum-visits`); castle data is in `src/data/castles.json` via `useCastleStore`.

**Testing**: Vitest 4, `node` environment. Components are rendered with `renderToStaticMarkup`.
Leaflet and react-leaflet are replaced by stand-ins with `vi.mock` where needed (research R1).

**Target Platform**: Modern mobile and desktop browsers.

**Project Type**: Single-page web app (client-only).

**Performance Goals**: Panel readable within 1 s of a marker click (SC-004). The status refreshes
every 30 s while open (research R6).

**Constraints**: No runtime dependencies. Check-in is a placeholder only (PBI-011). Reduced-motion
respected (FR-021). Contrast WCAG AA. Open green and closed red reserved for status (FR-007).

**Scale/Scope**: 30 castles; one panel; roughly 10 new source files.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | How this plan complies |
|---|---|---|
| I. TDD (non-negotiable) | PASS | Every util, store, hook and component below gets a failing test first. `tasks.md` will order test tasks before implementation tasks. |
| II. Strict TypeScript | PASS | New code uses no `any` and no non-null `!`. Domain types come from `src/store/types.ts`. Castle fields are used as typed. |
| III. Functional components & conventions | PASS | Function components with named exports. Files: `src/components/CastleDetail*.tsx`, `src/utils/*.ts`, `src/hooks/useIsPhone.ts`, `src/store/useCastleSelectionStore.ts`. |
| IV. Every new component and hook is tested | PASS | Each new component has a `.test.tsx`; `useIsPhone` has a `.test.ts` (research R4). |
| V. No new dependencies | PASS | Zero packages. `ScrollText` and `X` are in the installed lucide-react. `panInside` is in Leaflet 1.9.4. |
| VI. No secrets | PASS | No keys. Images and websites come from existing data. |
| VII. Frontend design follows the taste-skill | PASS with deviations | Applied to the panel (dark-and-gold palette, one heading scale, 44 px close and check-in targets, reduced motion). Rules that do not fit a side panel are recorded in Complexity Tracking. |

**Gate result: PASS.** No violations. Open decisions below are product questions, not constitution
violations.

## Decisions (resolved by the product owner)

1. **The Leaflet popup is removed.** Clicking a marker opens only the detail panel. This changes
   feature 001: its FR-009, US1 acceptance scenario 3 and quickstart step 2 describe the popup and
   need updating separately.
2. **UI text is English for now**, as `CLAUDE.md` requires. Feature 001's Portuguese labels become
   English too. Internationalisation (pt / en) comes later; until then, strings stay literal in
   the components, so the later move is one extraction pass.

## Project Structure

### Documentation (this feature)

```text
specs/002-castle-detail-sidebar/
├── plan.md              # This file
├── research.md          # Phase 0 decisions (R1–R12)
├── data-model.md        # Entities, selection state, derived status
├── quickstart.md        # How to verify the feature
├── contracts/
│   └── detail-components.md   # Store API, utils, component props
├── checklists/
│   └── requirements.md
└── tasks.md             # Created later by /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── CastleMarker.tsx               # CHANGED: marker click selects the castle (eventHandlers); Leaflet Popup removed
│   ├── CastleMarker.test.tsx          # CHANGED: popup assertions replaced by a click-handler test
│   ├── CastleDetailPanel.tsx          # NEW: container; reads stores, owns Escape key and 30 s tick
│   ├── CastleDetailPanel.test.tsx     # NEW
│   ├── CastleDetailView.tsx           # NEW: presentational panel body (props only)
│   ├── CastleDetailView.test.tsx      # NEW
│   ├── CastleImage.tsx                # NEW: featured image with error and empty placeholder
│   ├── CastleImage.test.tsx           # NEW
│   ├── CastleBadge.tsx                # NEW: small coloured label (period, conservation)
│   ├── CastleBadge.test.tsx           # NEW
│   ├── OpeningStatus.tsx              # NEW: Open/Closed line and today's hours
│   ├── OpeningStatus.test.tsx         # NEW
│   ├── MapPanSync.tsx                 # NEW: pans the map inside MapContainer on desktop
│   ├── MapPanSync.test.tsx            # NEW
│   ├── CastlePopupContent.tsx         # REUSED by CastleDetailView for the title block (unchanged)
│   └── CastlePopupContent.test.tsx    # CHANGED: imports the shared contrast helper
├── hooks/
│   ├── useIsPhone.ts                  # NEW: matchMedia-based phone/desktop flag
│   └── useIsPhone.test.ts             # NEW
├── pages/
│   └── Map.tsx                        # CHANGED: renders <MapPanSync /> in the map and <CastleDetailPanel /> beside it
    (src/index.css: CHANGED, `.castellum-popup` rules removed)
    (src/utils/markers.ts and its test: CHANGED, visit-state labels in English)
├── store/
│   ├── useCastleSelectionStore.ts     # NEW: selectedCastleId, isOpen, select, close (not persisted)
│   ├── useCastleSelectionStore.test.ts# NEW
│   └── index.ts                       # CHANGED: export useCastleSelectionStore
└── utils/
    ├── openingHours.ts                # NEW: getOpeningStatus (pure, device local time)
    ├── openingHours.test.ts           # NEW
    ├── detailLayout.ts                # NEW: PHONE_BREAKPOINT_PX, isPhoneWidth, getPanPadding
    ├── detailLayout.test.ts           # NEW
    ├── contrast.ts                    # NEW: WCAG luminance and contrast ratio (moved from popup test)
    ├── contrast.test.ts               # NEW
    ├── castleDetailPalette.ts         # NEW: status and conservation colours, panel ground
    └── castleDetailPalette.test.ts    # NEW
```

**Structure Decision**: Single project, existing folders. Pure rules are in `src/utils/`. The
store and hook follow their naming convention. `CastleDetailPanel` is the only container; it reads
stores and passes plain props down, so `CastleDetailView` and the badges can be tested without a
store. `MapPanSync` is the only file that needs `react-leaflet` replaced in tests.

## Complexity Tracking

No constitution violations, so nothing to justify under Principles I–VI.

**Constitution VII (design-taste-frontend) deviations.** Recorded here, as the constitution
requires. The skill is written for company websites; these rules do not fit a side panel or a
sheet inside a map.

| Skill rule | Applied to the panel? | Why not / how |
|---|---|---|
| Dark, warm palette, no violet or lavender | Yes: dark ground #1a1209, gold title, steel-blue / amber / stone conservation colours | — |
| WCAG AA text contrast | Yes: checked for all text colours (`castleDetailPalette.test.ts`) | — |
| One heading scale, no captions | Yes: one `h2` (name), `h3` for sections, body text | — |
| Hero, sections, equal edges, one section per screen | No | Page layout rules. The panel is a scrollable column; its sections are the content, not screens. |
| Real photographs, full-colour icons, shader scenes | Partly: the castle's own image; lucide line icons, no shaders | Shaders and scenes are for landing pages (skill says so). Only the existing castle image is used. |
| Hover lift, photo zoom, dealt moments, motion layer | No | The panel has no linked cards. The only motion is the slide, which respects reduced motion (FR-021). |
| Font loading | No | System `Georgia, serif`, as in feature 001. No new font package. |
| Tap targets ≥ 44 px | Yes: close and check-in buttons are at least 44 px | — |

## Phase 1 outputs

- [data-model.md](./data-model.md): selection state, derived opening status, layout rules.
- [contracts/detail-components.md](./contracts/detail-components.md): store API, utils, component props.
- [quickstart.md](./quickstart.md): manual checks in the browser, including the desktop and phone
  views and reduced motion.
