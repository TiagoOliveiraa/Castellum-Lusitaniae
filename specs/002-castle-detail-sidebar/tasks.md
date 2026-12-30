# Tasks: Castle Detail Sidebar

**Input**: Design documents from `/specs/002-castle-detail-sidebar/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/detail-components.md,
quickstart.md

**Tests**: REQUIRED. Constitution Principle I (TDD, non-negotiable): every test task comes before
its implementation task, and the test must be run and seen failing for the expected reason first.

**Organization**: Tasks are grouped by user story so each can be implemented and tested on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: US1, US2 or US3 (from spec.md)

## Path Conventions

Single project. Source in `src/`; tests sit next to their files as `*.test.ts(x)` (Principle III).
Tests run with Vitest in its `node` environment, with no new packages (research.md R1).

## Testing conventions used by all test tasks

- **Rendering components**: `renderToStaticMarkup` from `react-dom/server`; assert on the HTML.
- **Effects do not run** in these tests. Behaviour that lives in `useEffect` is kept in pure
  functions and tested directly (research.md R1). Interaction is checked in the browser
  (quickstart.md).
- **Leaflet stand-ins**: any test that renders `MapPanSync` or `CastleMarker` mocks `leaflet` and
  `react-leaflet` with `vi.mock`, as in feature 001. Type the stand-ins; no `any`.
- **Store state**: reset before each test with `useCastleSelectionStore.setState({ castleId: null,
  isOpen: false })` and `useVisitStore.setState({ visited: [] })`.
- **Dates in opening-hours tests**: build with the local-time constructor
  (`new Date(2026, 11, 14, 12, 0)`), so the device-local rule in research.md R5 is what is tested.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Record the starting state.

- [X] T001 Record the baseline: run `npm run lint`, `npm run test` and `npm run build` on this
  branch before any change, and write any existing failures under "Baseline" at the end of
  `specs/002-castle-detail-sidebar/tasks.md`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared helpers and state that every story uses (plan.md Structure; research.md R2,
R4, R8).

**CRITICAL**: No user story work starts until this phase is complete.

### Tests (write first, confirm they FAIL)

- [X] T002 [P] Write failing tests in `src/utils/contrast.test.ts` for `relativeLuminance(hex)`
  and `contrastRatio(a, b)`: black on white is 21; the same colour on itself is 1; the order of
  arguments does not matter; `#c9a84c` on `#1a1209` is at least 4.5 (research.md R8).
- [X] T003 [P] Write failing tests in `src/utils/detailLayout.test.ts`: `PHONE_BREAKPOINT_PX` is
  768; `isPhoneWidth(767)` is true and `isPhoneWidth(768)` is false; `DESKTOP_PANEL_WIDTH_PX` is
  400; `getPanPadding(false)` returns `{ paddingBottomRight: [400, 0] }` and `getPanPadding(true)`
  returns `null` (research.md R3, R4; contracts `detailLayout.ts`).
- [X] T004 [P] Write failing tests in `src/store/useCastleSelectionStore.test.ts`: the initial
  state is `castleId: null, isOpen: false`; `select('2')` sets `castleId` to `'2'` and `isOpen` to
  true; `close()` sets `isOpen` to false and keeps `castleId`; `select('3')` while open switches
  the castle and keeps the panel open (data-model.md CastleSelection, FR-023).
- [X] T005 [P] Write failing tests in `src/hooks/useIsPhone.test.ts`. Use a probe component built
  with `createElement` (the file stays `.ts`). With `vi.stubGlobal('window', { matchMedia })`
  where `matches` is true, the probe renders `phone`; with `matches` false it renders `desktop`;
  with no `window` it renders `desktop` (research.md R4).

### Implementation

- [X] T006 Create `src/utils/contrast.ts` with `relativeLuminance` and `contrastRatio` (WCAG
  2.x). Run T002 and confirm it passes. Then update `src/components/CastlePopupContent.test.tsx` to
  import these helpers from `src/utils/contrast.ts` and delete its local copies; its assertions do
  not change. Run `npm run test` and confirm it stays green (research.md R8).
- [X] T007 [P] Create `src/utils/detailLayout.ts` with `PHONE_BREAKPOINT_PX = 768`,
  `DESKTOP_PANEL_WIDTH_PX = 400`, `isPhoneWidth`, and `getPanPadding` as in
  contracts/detail-components.md. Run T003 and confirm it passes.
- [X] T008 Create `src/store/useCastleSelectionStore.ts` (Zustand `create`, not persisted) with
  `castleId`, `isOpen`, `select` and `close`, as in contracts/detail-components.md. Export it from
  `src/store/index.ts`. Run T004 and confirm it passes.
- [X] T009 Create `src/hooks/useIsPhone.ts`: `useState` initialised from
  `window.matchMedia('(max-width: 767.98px)')` (false when there is no `window`), with a `change`
  listener in `useEffect` that updates it. Build the query string from `PHONE_BREAKPOINT_PX`
  (depends on T007). Run T005 and confirm it passes.

**Checkpoint**: Shared helpers and selection state exist and are tested. Story work can start.

---

## Phase 3: User Story 1 - Open a castle's details from its marker (Priority: P1) 🎯 MVP

**Goal**: Clicking a marker opens the panel in the right layout for the device; the panel closes
with a visible control, Escape, or keyboard; on desktop the map pans so the marker stays visible.

**Independent Test**: Click a marker on desktop and on a phone-sized screen; the panel opens in the
right layout, switches to another castle, closes, and the map pans on desktop (quickstart.md §2–3).

### Tests for User Story 1 (write first, confirm they FAIL) ⚠️

- [X] T010 [P] [US1] In `src/components/CastleMarker.test.tsx`, remove the feature 001 popup
  assertions (popup content and the `castellum-popup` class), and add a failing test: the stand-in
  `Marker` reports whether an `eventHandlers.click` function is passed, and the test asserts it is
  a function (spec US1 scenarios 1 and 2; decision 1 in plan.md).
- [X] T011 [P] [US1] Write a failing test in `src/components/CastleDetailView.test.tsx`: the view
  renders a close control with `aria-label="Close castle details"`, `type="button"`, and inline
  width and height of 44px (spec FR-020; plan Complexity Tracking, tap target).
- [X] T012 [P] [US1] Write a failing test in `src/components/CastleDetailPanel.test.tsx`, with
  the store state set before rendering:
  - with `castleId` null, no castle name appears in the output;
  - with `castleId` set to castle `'1'` and `isOpen` true, the castle's name appears and the panel
    has no `inert` attribute;
  - with `isOpen` false, the panel has `inert` (research.md R12; FR-021).
- [X] T013 [P] [US1] Write a failing test in `src/components/MapPanSync.test.tsx`, with
  `react-leaflet` and `leaflet` stand-ins: rendering outputs nothing (the component renders `null`),
  and the module exports `MapPanSync` as a function (contracts `MapPanSync`). The pan logic itself
  is tested in T003 (research.md R3).

### Implementation for User Story 1

- [X] T014 [US1] In `src/components/CastleMarker.tsx`, remove the Leaflet `Popup` and its
  `CastlePopupContent` child, and add
  `eventHandlers={{ click: () => useCastleSelectionStore.getState().select(castle.id) }}` to the
  react-leaflet `Marker`, so clicking a marker selects the castle (spec US1 scenario 1; depends on
  T008; plan.md decision 1). Run T010 and confirm it passes.
- [X] T015 [US1] Create `src/components/CastleDetailView.tsx` with the props from
  contracts/detail-components.md (`castle`, `visitState`, `now`, `isPhone`, `onClose`). For now it
  renders the title block by reusing `CastlePopupContent` (name and visit-state label, research.md
  R9) and the close control: a 44px `button` with `aria-label="Close castle details"` and the
  lucide `X` icon, calling `onClose`. Run T011 and confirm it passes.
- [X] T016 [US1] Create `src/components/CastleDetailPanel.tsx`. It is the container: it reads
  `castleId` and `isOpen` from `useCastleSelectionStore`, `castles` from `useCastleStore`,
  `visited` from `useVisitStore`, and `useIsPhone()`. It computes `visitState` with
  `getVisitState` (no location). It renders a styled panel:
  - desktop: fixed on the right, `width: 400px`, slide with `transform: translateX(100%)` closed
    and `translateX(0)` open;
  - phone: fixed at the bottom, full width, `max-height: 85vh`, slide with `translateY(100%)`;
  - 300 ms transition, `transition: none` under `@media (prefers-reduced-motion: reduce)`;
  - `inert` when closed, `data-open` reflecting `isOpen` (research.md R12).
  It renders `CastleDetailView` with `onClose = close`. It adds a `keydown` listener for Escape
  only while open (`useEffect`). It renders nothing for the castle when `castleId` is null.
  Run T012 and confirm it passes. Depends on T009, T015.
- [X] T017 [US1] Create `src/components/MapPanSync.tsx`. It reads `castleId`, `isOpen` and
  `castles`, and `useIsPhone()`. It calls `useMap()` from `react-leaflet`. In a `useEffect` that
  runs when `isOpen` becomes true, it calls `map.panInside([lat, lng], getPanPadding(isPhone))`
  when the padding is not null, using `coordinates` of the selected castle (data-model.md
  Castle.coordinates). It renders `null`. Run T013 and confirm it passes. Depends on T007, T008.
- [X] T018 [US1] In `src/pages/Map.tsx`, render `<MapPanSync />` inside `FullMap` next to
  `<CastleMarkers />`, and render `<CastleDetailPanel />` beside `FullMap` (wrap the return in a
  fragment). Do not change the existing map code otherwise. In `src/index.css`, delete the
  `.castellum-popup` rules, which no longer apply. In `src/utils/markers.ts`, change the visit-state
  labels to English ("Visited", "Nearby", "Not visited") and update the expected strings in
  `src/utils/markers.test.ts`, `src/components/CastlePopupContent.test.tsx` and
  `src/components/CastleMarker.test.tsx` (decision 2). Run `npm run test` and `npm run build`.
  Depends on T016, T017.

**Checkpoint**: Clicking a marker opens the right panel for the device; close, Escape and switching
castles work; desktop pans the map (quickstart.md §2–3). MVP demoable.

---

## Phase 4: User Story 2 - Read what a castle offers (Priority: P1)

**Goal**: The panel shows the featured image, name, district, period and conservation badges,
description, curiosities with a scroll icon, difficulty, visit time, XP, a check-in placeholder and
the website link when one exists.

**Independent Test**: Open a castle with a website (Guimarães) and one without; every item from
spec US2 is shown with that castle's data, and the link appears only where a website exists
(quickstart.md §5).

### Tests for User Story 2 (write first, confirm they FAIL) ⚠️

- [X] T019 [P] [US2] Write failing tests in `src/utils/castleDetailPalette.test.ts`, using
  `contrastRatio` from `src/utils/contrast.ts`:
  - `PANEL_PALETTE.title` and `PANEL_PALETTE.text` are at least 4.5:1 on `PANEL_PALETTE.ground`;
  - the open and closed colours are at least 4.5:1 on the ground;
  - each `CONSERVATION_COLOUR` value is at least 4.5:1 on the ground;
  - each conservation colour lies outside the green hue range (75°–165°) and the red range
    (under 20° or over 340°), so green and red stay reserved for status (FR-007; research.md R7).
    Compute hue in a local test helper.
- [X] T020 [P] [US2] Write a failing test in `src/components/CastleBadge.test.tsx`: the label is
  rendered as text and the colour is set as the `color` style of the element.
- [X] T021 [P] [US2] Write a failing test in `src/components/CastleImage.test.tsx`: with `src` set
  it renders an `img` with that `src` and the given `alt`; with no `src` it renders no `img` and a
  placeholder element with `data-testid="castle-image-placeholder"` (spec FR-004).
- [X] T022 [P] [US2] Extend `src/components/CastleDetailView.test.tsx` with failing tests, for a
  castle built with the fields in `data-model.md` and a website:
  - the name, district, the period label, the conservation label, and the description appear;
  - every curiosity appears as a list item, and the markup contains the `lucide-scroll-text` class;
  - difficulty shows "Moderate" for `moderado` and visit time shows "About 60 min"
    (data-model.md Castle.difficulty, Castle.visitDuration);
  - XP shows "150 XP" for a `moderado` castle in the Reconquista period, the value `calculateXp`
    returns (spec FR-011);
  - the check-in control is a `disabled` button labelled "Check in" with the text "Coming soon"
    (spec FR-012);
  - a link with `target="_blank"` and `rel="noopener noreferrer"` to `castle.website` appears when
    `website` is set, and no link appears when it is not (spec FR-019; data-model.md Castle.website).

### Implementation for User Story 2

- [X] T023 [P] [US2] Create `src/utils/castleDetailPalette.ts`: `PANEL_PALETTE` (`ground` `#1a1209`,
  `title` `#c9a84c`, `text` `#e8d9b0`), `STATUS_COLOUR` (`open` `#6fbf73`, `closed` `#d9534f`,
  `unknown` = text colour), and `CONSERVATION_COLOUR` for each `ConservationState` value
  (`Conservado` `#8fb3d9`, `Degradado` `#e0a04a`, `Ruína` `#b5a38a`), typed with the enum from
  `src/store/types.ts` (data-model.md ConservationColour; Castle.conservationState). Run T019 and
  confirm it passes. Depends on T006.
- [X] T024 [P] [US2] Create `src/components/CastleBadge.tsx` (named export, props `label` and
  `colour`), a small pill with a border in the same colour. Run T020 and confirm it passes.
- [X] T025 [P] [US2] Create `src/components/CastleImage.tsx` (props `src?` and `alt`): an `img`
  when `src` is set; on `onError` it switches to the placeholder block with the same 16:9 aspect
  ratio (`useState` for the error flag). Run T021 and confirm it passes. Use `images[0]` from the
  castle in the caller (data-model.md Castle.images: may be empty).
- [X] T026 [US2] Extend `src/components/CastleDetailView.tsx` to show, in order: `CastleImage`,
  the title block (`CastlePopupContent`), district, period and conservation `CastleBadge`s (the
  conservation colour from `CONSERVATION_COLOUR`, data-model.md Castle.conservationState; the period
  label from `castle.period`), description, the curiosities list with lucide `ScrollText`, difficulty
  as "Easy" / "Moderate" / "Hard" for `fácil` / `moderado` / `difícil` (data-model.md
  Castle.difficulty), visit time as "About N min" (Castle.visitDuration), XP from `calculateXp`
  (xp.ts), the check-in `disabled` button with "Coming soon", and the website link only when
  `castle.website` is set (Castle.website optional). Run T022 and confirm it passes. Depends on
  T015, T023, T024, T025.

**Checkpoint**: The panel shows the full content in spec US2 and is themed and tested.

---

## Phase 5: User Story 3 - Know whether the castle is open now (Priority: P2)

**Goal**: The panel shows Open (green, with closing time) or Closed (red, with next opening time),
using the device's local time; today's hours are highlighted; the status updates while the panel
is open.

**Independent Test**: With a castle's hours and a chosen device time, the status line, colour,
closing or next-opening time, and highlighted hours are correct, including the boundary minutes
(quickstart.md §4).

### Tests for User Story 3 (write first, confirm they FAIL) ⚠️

- [X] T027 [P] [US3] Write failing tests in `src/utils/openingHours.test.ts` for
  `getOpeningStatus(hours, now)` (contracts `openingHours.ts`; research.md R5; data-model.md
  OpeningStatus). Cover:
  - open at 12:00 for 10:00–18:00 → `{ kind: 'open', closesAt: '18:00' }`;
  - 09:59 before opening → `closed` with `dayOffset: 0` and `time: '10:00'`;
  - exactly 18:00 → `closed`;
  - after 18:00 with hours tomorrow → `closed`, `dayOffset: 1`;
  - no entry today and an entry three days later → `closed`, `dayOffset: 3`;
  - no entry for any of the next seven days → `{ kind: 'unknown' }`;
  - `00:00`–`23:59` at 23:58 → open with `closesAt: '23:59'`;
  - no entry today but hours later in the week → not `unknown` (spec FR-018; data-model.md
    Castle.openingHours).
- [X] T028 [P] [US3] Write failing tests in `src/components/OpeningStatus.test.tsx`, with the
  props from contracts `OpeningStatus` (`status`, `now`, `todayHours`):
  - `open` → text "Open · closes at 18:00" in `STATUS_COLOUR.open`;
  - `closed` with `dayOffset: 0` → "Closed · opens today at 09:00"; `1` → "Closed · opens tomorrow at
    09:00"; `3` → "Closed · opens on <weekday> at 09:00", with the weekday computed from `now` (spec
    FR-013 to FR-015);
  - `unknown` → "Hours not available" and no green or red colour (spec FR-018);
  - `todayHours` "10:00–18:00" is shown highlighted; `null` shows nothing extra.

### Implementation for User Story 3

- [X] T029 [US3] Create `src/utils/openingHours.ts` with `OpeningStatus` and `getOpeningStatus`
  as in data-model.md OpeningStatus and contracts. It converts "HH:MM" strings to minutes, uses
  `now.getDay()` and the local minute of day, and looks ahead up to seven days. Run T027 and
  confirm it passes. Depends on the `Castle.openingHours` field of `src/store/types.ts` (data-model.md
  Castle.openingHours: keys may be missing).
- [X] T030 [US3] Create `src/components/OpeningStatus.tsx` (named export; props `status`, `now`,
  `todayHours`). Render the status line with the colour from `STATUS_COLOUR`, the closing or
  next-opening text in the form given in spec FR-014 and FR-015, the weekday from `now` for
  `dayOffset` 2–6, and a highlighted today's-hours line. Run T028 and confirm it passes. Depends on
  T023, T029.
- [X] T031 [US3] Extend `src/components/CastleDetailView.tsx`: compute
  `getOpeningStatus(castle.openingHours, now)` and today's hours text (for example "10:00–18:00",
  or `null` when that day has no entry) from `now.getDay()` and the weekday key, and render
  `OpeningStatus` in place of the content slot after the title block (spec FR-016). Add a failing
  test first in `src/components/CastleDetailView.test.tsx`: at a given `now` inside hours, the output
  contains "Open · closes at 18:00". Confirm the test fails, then pass it. Depends on T030.
- [X] T032 [US3] In `src/components/CastleDetailPanel.tsx`, keep `now` in state initialised to
  `new Date()`, refreshed by `setInterval` every 30 seconds in a `useEffect` while `isOpen` is true,
  and cleared when the panel closes or unmounts (research.md R6; spec FR-017). Pass `now` to
  `CastleDetailView`. The interval is covered by the browser check in quickstart.md §4; this effect
  is not tested in Vitest (research.md R1). Depends on T031.

**Checkpoint**: The panel shows the live opening status and today's hours; the status updates
without reopening (quickstart.md §4).

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Quality gates and final checks across all stories.

- [ ] T033 [P] Run `npx tsc -p tsconfig.app.json --noEmit --strict` and confirm there are no errors
  in the new and changed files: `src/utils/contrast*.ts`, `src/utils/detailLayout*.ts`,
  `src/utils/openingHours*.ts`, `src/utils/castleDetailPalette*.ts`,
  `src/store/useCastleSelectionStore*.ts`, `src/hooks/useIsPhone*.ts`, `src/components/CastleDetail*.tsx`,
  `src/components/CastleBadge*.tsx`, `src/components/CastleImage*.tsx`,
  `src/components/OpeningStatus*.tsx`, `src/components/MapPanSync*.tsx`,
  `src/components/CastleMarker*.tsx`. Then grep those files to confirm there is no `any` and no
  `!` non-null assertion (Principle II).
- [ ] T034 [P] Remove any code comments from the new and changed files listed in T033, because
  `CLAUDE.md` forbids them unless asked. Keep test names as the only description.
- [ ] T035 [P] Run `npm run format` on the new and changed files, then `npm run format:check` for
  those files (constitution Quality Gates).
- [ ] T036 Run `npm run lint`, `npm run test` and `npm run build`. All must pass, apart from any
  baseline failures recorded in T001.
- [ ] T037 Go through `specs/002-castle-detail-sidebar/quickstart.md` §2–6 in the browser: desktop
  panel, phone sheet, opening status, visual and content checks, reduced motion. Record the results
  in a task note under this task.

---

## Dependencies & Execution Order

### Phase dependencies

- **Setup (Phase 1)**: none.
- **Foundational (Phase 2)**: blocks all stories.
- **US1 (Phase 3)**: depends on Phase 2.
- **US2 (Phase 4)**: depends on T015 (the view exists) and Phase 2 (contrast helper, T006).
- **US3 (Phase 5)**: depends on US2's view (T026). Its `getOpeningStatus` (T029) is independent.
- **Polish (Phase 6)**: depends on all stories.

### Task-level dependencies

- T006 → T019; T007 → T017, T009; T008 → T014, T017; T009 → T016.
- T015 → T026 (the view); T023 → T026, T030; T024, T025 → T026.
- T029 → T030 → T031 → T032.

### Parallel opportunities

- T002, T003, T004, T005 run in parallel (different files).
- T010–T013 run in parallel. T019–T022 run in parallel. T027 and T028 run in parallel.
- Within a story, the implementation tasks that touch different files (for example T023, T024,
  T025) can run in parallel after their tests.

Same-file note: T022 and T031 both edit `CastleDetailView.test.tsx`; T015, T026 and T031 all edit
`CastleDetailView.tsx`. Run these one after another.

---

## Implementation Strategy

### MVP first (User Story 1)

1. Phase 1 (T001), then Phase 2 (T002–T009).
2. Phase 3 (T010–T018).
3. **Stop and validate** with quickstart.md §2–3: marker opens the panel, closes, switches,
   and pans the map on desktop. The panel is a shell only at this point.

### Incremental delivery

1. US1: opening and closing the panel.
2. US2: full content, themed and contrast-checked.
3. US3: live opening status.
4. Polish.

---

## Notes

- Every test task must be run and seen failing before its implementation task (Principle I).
- Do not add packages (Principle V). If a task seems to need one, stop and ask.
- Check-in is a placeholder only; PBI-011 (TOL-16) owns its behaviour.
- Decisions (plan.md): the feature 001 popup is removed (T014, T018); UI text is English, with
  i18n (pt / en) deferred.
- Feature 001 `spec.md` (FR-009, US1 scenario 3) and `quickstart.md` (step 2) still describe the
  popup. Update them separately; this task list does not touch them.

## Baseline

Recorded by T001 (before any change, on this branch):

- `npx vitest run`: PASS, 46 tests (feature 001 suite).
- `npx tsc -b`: PASS.
- `npm run build`: PASS (chunk size warning only).
- `npm run lint`: FAIL. 387 Prettier errors in existing `src` files. `eslint.config.js` now enforces Prettier (commit "Add Prettier via ESLint plugin"). Not caused by this feature and not fixed here; new and touched files lint clean.

## Task notes

- T012 (US1): run as a pure `CastleDetailPanelView` with props, not through the store. `renderToStaticMarkup` reads zustand's initial state, so store-driven output cannot be asserted (same limit as feature 001 T017). The container `CastleDetailPanel` only wires stores; its behaviour is checked in the browser (quickstart.md §2).
- T010 (US1): the feature 001 popup assertions were replaced, and the English labels from T018 were applied to the 001 tests.
- US1 implemented: T001–T018 complete. Gates: 68 tests pass, `tsc -b` passes, build passes.
- US2 implemented: T019–T026 complete. Gates: 83 tests pass, `tsc -b` passes.
- Period and conservation badges show the stored data values as they are ("Medieval - Reconquista", "Conservado", "Ruína"). These come from `castles.json`, not from UI strings, so they stay as data until the i18n work. The difficulty label is English ("Easy", "Moderate", "Hard").
- US3 implemented: T027–T032 complete. Gates: 102 tests pass, `tsc -b` passes, build passes, lint clean on the touched files.
- The 30-second refresh (T032) re-renders the panel from a timer and reads the time at render, instead of calling setState inside the effect, which the react-hooks lint rule rejects. The timer itself is not unit-tested, as planned in research.md R1; it is checked in the browser (quickstart.md §4).
- `getTodayHours` was added to `src/utils/openingHours.ts` for the today's-hours line; it is covered in `openingHours.test.ts`.
