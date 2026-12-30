# Research: Castle Detail Sidebar

Phase 0 decisions. Each one resolves a point the spec leaves to the plan. Technical context:
[plan.md](./plan.md).

## R1. Testing without new dependencies

- **Decision**: Same approach as feature 001. Components are rendered to HTML with
  `renderToStaticMarkup` (react-dom/server) and asserted on the string. Leaflet and react-leaflet
  are replaced by `vi.mock` stand-ins in any test that renders a component importing them.
  Effects (`useEffect`) do not run in this setup, so behaviour that lives in effects is kept in
  pure functions that are tested directly.
- **Rationale**: Constitution Principle V forbids new packages without approval. Vitest runs in
  the `node` environment with no DOM, so jsdom or Testing Library would be new dependencies.
- **Alternatives considered**: jsdom + `@testing-library/react` (new dev dependencies, not
  approved); Vitest browser mode (needs Playwright). Both rejected for the same reason as in
  001 R1.
- **Known limit**: interaction (click to open, Escape to close, sheet animation, image error
  fallback) is verified manually in the browser (quickstart.md). This is the same limit 001
  accepted.

## R2. Where the selected castle lives

- **Decision**: A new Zustand store `useCastleSelectionStore` (`src/store/useCastleSelectionStore.ts`)
  holding `castleId: string | null` and `isOpen: boolean`, with `select(castleId)` and `close()`.
  It is not persisted.
- **Rationale**: The marker (inside the map), the panel (outside the map) and the map centring
  effect all need the same selection. The store follows the project convention
  (`use<Name>Store.ts`, exported from `src/store/index.ts`) and is testable as plain state.
  `isOpen` is separate from `castleId` so that closing keeps the castle in place while the panel
  slides out; the content does not blank during the animation.
- **Alternatives considered**: React context (not the project pattern); URL query parameter
  (adds routing state for a transient UI choice, and the spec does not ask for deep links).

## R3. Keeping the selected castle visible on desktop (FR-022)

- **Decision**: When the panel opens on a desktop-sized screen, call Leaflet's
  `map.panInside(latlng, { paddingBottomRight: [400, 0] })` on the selected castle. The padding
  equals the panel width (400 px). The call lives in a small `MapPanSync` component inside
  `MapContainer` (it needs `useMap`). Its padding comes from the pure function
  `getPanPadding(isPhone)`, which returns `{ paddingBottomRight: [400, 0] }` on desktop and
  `null` on phone (no pan, because the sheet covers the bottom, not the side).
- **Rationale**: `panInside` is an existing Leaflet API (1.9.4 in node_modules), so no new code
  for projection maths. It moves the map only when the marker would be hidden behind the panel,
  so it does not jump when the marker is already visible.
- **Alternatives considered**: `map.setView` on every selection (always recentres, which
  disturbs the player's chosen zoom); `flyTo` with fixed offsets (same problem, plus animation
  cost).

## R4. Phone versus desktop layout (FR-002, FR-003)

- **Decision**: Breakpoint 768 px (confirmed in the spec). A pure function
  `isPhoneWidth(width: number): boolean` in `src/utils/detailLayout.ts` holds the rule. A hook
  `useIsPhone()` in `src/hooks/useIsPhone.ts` wraps `window.matchMedia('(max-width: 767.98px)')`
  and updates on change. The layout is switched with styled-components props (`$phone`).
- **Rationale**: One CSS media query alone would not let the component choose its behaviour (e.g.
  the Leaflet pan padding in R3). The hook gives both the style and the logic one source.
- **Alternatives considered**: CSS-only switching (cannot drive R3); `window.innerWidth` read
  once (does not update on rotate or resize).
- **Test note**: the hook's initial value comes from a function passed to `useState`, so
  `renderToStaticMarkup` sees the value when `matchMedia` is stubbed with `vi.stubGlobal`.

## R5. Open, closed and next-opening rules

- **Decision**: A pure module `src/utils/openingHours.ts` exports
  `getOpeningStatus(hours, now: Date)`. It uses the device's local day and time (`now.getDay()`,
  `now.getHours()*60+now.getMinutes()`), no time zone conversion. Results:
  - `{ kind: 'unknown' }` when today's entry is missing (FR-018: "Hours not available");
  - `{ kind: 'open', closesAt }` when open now (`open <= t < close`), with `closesAt` as "HH:MM";
  - `{ kind: 'closed', opens: { dayOffset: 0|1|2..6, time } }` otherwise, where `dayOffset`
    is the first day from today (0 = today, after the current time) that has hours. The view
    turns `dayOffset` into "today", "tomorrow" or a weekday name.
- **Edge rules**: "00:00"–"23:59" is open all day and `closesAt` is "23:59". At exactly the
  closing minute the castle is closed (`t < close`). A closed castle whose hours for today have
  already passed looks ahead to tomorrow and onward; if no day in the next 7 has hours, the
  result is `unknown`.
- **Rationale**: The spec asks for the device's current time (spec US3). Keeping the function
  pure and passing `now` in makes the boundaries testable without fake timers.
- **Alternatives considered**: Using `Date` inside the function (not testable at boundaries);
  a time-zone library (not needed: the spec uses the device's local time, and adding a package
  needs approval under Principle V).

## R6. Live update when the castle opens or closes (FR-017)

- **Decision**: The status is computed from a `now` value kept in state by
  `CastleDetailPanel`, refreshed by a `setInterval` every 30 seconds while the panel is open.
  The interval is cleared when the panel closes.
- **Rationale**: A 30-second tick is accurate enough for opening times (minute resolution) and
  cheap. It needs no store.
- **Alternatives considered**: A tick every second (wasteful); a timer scheduled exactly for the
  next opening or closing (more code for a 30-second error at most).

## R7. Open and closed colours and conservation colours (FR-007, FR-013)

- **Decision**: Status colours: open green `#6fbf73`, closed red `#d9534f`, both checked for
  WCAG AA contrast against the panel ground (#1a1209). Conservation colours must not be green or
  red. Chosen: Conservado `#8fb3d9` (steel blue), Degradado `#e0a04a` (amber), Ruína `#b5a38a`
  (weathered stone). Each is checked for 4.5:1 contrast on the ground and for not being within
  the green or red hue range.
- **Rationale**: Spec FR-007 and FR-013 need green and red to mean open and closed only. Lavender and
  violet are excluded by the design-taste skill (see Complexity Tracking in plan.md).
- **Test**: `src/utils/castleDetailPalette.test.ts` checks the contrast ratios and the hue rule
  with the shared helper from R8.

## R8. Shared contrast helper

- **Decision**: Move the WCAG luminance and contrast functions out of
  `CastlePopupContent.test.tsx` into `src/utils/contrast.ts` (pure, with its own test). The
  popup test and the new palette test both import it.
- **Rationale**: Two features now need the same check; duplicating it would be the copy the
  constitution asks us to avoid (reuse where it makes sense).
- **Impact**: a small refactor of an existing test file. Its assertions stay the same.

## R9. Reusing the existing popup content (spec request)

- **Decision**: The panel's title block reuses `CastlePopupContent` (name and visit-state label)
  unchanged. No second copy of that heading is written.
- **Rationale**: The user asked to reuse `CastlePopupContent` where it makes sense. The title block
  of the panel is the same information in the same form.
- **Open point**: the Leaflet popup from feature 001 still opens on marker click (see plan.md
  Open decisions). The popup's styling is unchanged.

## R10. Icons, images, links

- **Decision**:
  - Curiosities list icon: lucide-react `ScrollText` (exists in the installed package, checked
    in node_modules). Close icon: lucide `X`. Both use the existing lucide dependency.
  - Featured image: `castle.images[0]` when present. `CastleImage` holds an `error` state; an
    error or a missing image renders a neutral placeholder block with the same aspect ratio.
    Every castle in the current dataset has one image URL; the placeholder is for failures.
  - Website: `castle.website` (2 of 30 castles). The link uses `target="_blank"` and
    `rel="noopener noreferrer"`.
- **Rationale**: no new dependency (Principle V); each item is a direct reading of the spec.

## R11. Check-in placeholder (spec constraint)

- **Decision**: A `<button type="button" disabled>` labelled "Check in" with a visible note
  "Coming soon". No handler. The label and note are the only things PBI-011 (TOL-16) will
  replace.
- **Rationale**: spec FR-012 requires a visible placeholder that records nothing.

## R12. Animation and reduced motion (FR-021)

- **Decision**: The panel is always mounted. Closed state is a transform outside the viewport
  (`translateX(100%)` on desktop, `translateY(100%)` on phone) with a CSS `transition` of 300 ms.
  The closed panel gets the React `inert` attribute so keyboard focus cannot reach it. Under
  `@media (prefers-reduced-motion: reduce)` the transition is `none`.
- **Rationale**: Keeping the panel mounted makes the close animation work without extra state,
  and `inert` keeps hidden controls out of the tab order.
- **Test**: static markup shows the `inert` attribute when closed and no `inert` when open;
  the transition rule is checked in the browser.
