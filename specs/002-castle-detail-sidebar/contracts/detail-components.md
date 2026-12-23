# Contract: Castle detail panel

Interfaces this feature exposes to the rest of the app. Tests are written against them first
(Principle I). Types refer to [data-model.md](../data-model.md).

## `src/store/useCastleSelectionStore.ts`

```ts
type CastleSelectionStore = {
  castleId: string | null;
  isOpen: boolean;
  select: (castleId: string) => void;
  close: () => void;
};
export const useCastleSelectionStore: UseBoundStore<StoreApi<CastleSelectionStore>>;
```

- `select(id)` sets `castleId` and `isOpen = true`.
- `close()` sets `isOpen = false` and leaves `castleId`.
- Not persisted. Exported from `src/store/index.ts`.

## `src/utils/openingHours.ts` (pure)

```ts
export type OpeningHoursEntry = { open: string; close: string } | 'closed';
export type OpeningStatus =
  | { kind: 'unknown' }
  | { kind: 'open'; closesAt: string }
  | { kind: 'closed'; opens: { dayOffset: number; time: string } };

export function getOpeningStatus(
  hours: Castle['openingHours'],
  now: Date
): OpeningStatus;
```

Behaviour each line becomes a test:

- An entry for today with `open <= t < close` → `open`, `closesAt` = `close`.
- `00:00`–`23:59` is open at 23:58 and `closesAt` is `23:59`.
- At exactly `close` → `closed`.
- Before today's `open` → `closed`, `dayOffset: 0`, `time` = today's `open`.
- After today's `close` with an entry tomorrow → `closed`, `dayOffset: 1`.
- No entry today, entry in 3 days → `closed`, `dayOffset: 3`.
- No entry for any of the next 7 days → `unknown`.
- Missing today's entry but Monday through Sunday later in the week → looks ahead, not `unknown`.

## `src/utils/detailLayout.ts` (pure)

```ts
export const PHONE_BREAKPOINT_PX = 768;
export const DESKTOP_PANEL_WIDTH_PX = 400;
export function isPhoneWidth(width: number): boolean;      // width < 768
export function getPanPadding(isPhone: boolean):
  { paddingBottomRight: [number, number] } | null;         // desktop: [400, 0]; phone: null
```

## `src/utils/contrast.ts` (pure)

```ts
export function relativeLuminance(hex: string): number;
export function contrastRatio(a: string, b: string): number;   // WCAG 2.x, >= 1
```

## `src/utils/castleDetailPalette.ts` (pure)

```ts
export const PANEL_PALETTE: { ground: string; title: string; text: string };
export const STATUS_COLOUR: { open: string; closed: string; unknown: string };
export const CONSERVATION_COLOUR: Record<ConservationState, string>;
```

Checked in tests: text colours ≥ 4.5:1 on `ground`; conservation colours ≥ 4.5:1 on `ground`
and not in the green or red hue range; open and closed colours ≥ 4.5:1 on `ground`.

## `src/hooks/useIsPhone.ts`

```ts
export function useIsPhone(): boolean;
```

- Initial value from `window.matchMedia('(max-width: 767.98px)').matches`, false when `window` is
  missing.
- Updates on the media query's `change` event.

## Components (`src/components/`)

### `CastleDetailPanel` (no props, container)

- Reads `castleId`, `isOpen` from `useCastleSelectionStore`, `castles` from `useCastleStore`,
  `visited` from `useVisitStore`, and `useIsPhone()`.
- Computes `visitState` with `getVisitState` and `now` (refreshed every 30 s while open).
- Renders `CastleDetailView` inside a styled panel: right side on desktop (400 px), bottom sheet on
  phone. Closed state: off-screen and `inert`.
- Escape key closes the panel (`close()`), listener added only while open.
- Renders nothing extra when `castleId` is null.

### `CastleDetailView` (props only)

```ts
type CastleDetailViewProps = {
  castle: Castle;
  visitState: VisitState;
  now: Date;
  isPhone: boolean;
  onClose: () => void;
};
```

- Shows, in order: `CastleImage`; `CastlePopupContent` (name and visit-state label, the reused
  title block); district; `CastleBadge` for period and conservation; `OpeningStatus`; description;
  curiosities list with `ScrollText` icon; difficulty and visit time; XP (`calculateXp`); check-in
  placeholder (disabled button, "Coming soon"); website link when `castle.website` exists.
- Close control: a 44 px `button` with `aria-label="Close castle details"` and the `X` icon.

### `CastleImage`

```ts
type CastleImageProps = { src?: string; alt: string };
```

- Renders `<img alt>` when `src` is set. On load error, renders a neutral placeholder block with
  the same aspect ratio. With no `src`, renders the placeholder directly.

### `CastleBadge`

```ts
type CastleBadgeProps = { label: string; colour: string };
```

### `OpeningStatus`

```ts
type OpeningStatusProps = { status: OpeningStatus; now: Date; todayHours: string | null };
```

- `now` gives the weekday name for `dayOffset` 2–6.
- `todayHours` is e.g. "10:00–18:00", or `null` when there is no entry for today.
- Renders the status line (text, colour by kind) and the highlighted today's-hours line.

### `MapPanSync` (no props, container)

- Inside `MapContainer`. Reads `castleId` and `isOpen` from `useCastleSelectionStore`, `castles`
  from `useCastleStore`, and `useIsPhone()`.
- When `isOpen` becomes true and the layout is desktop, calls
  `map.panInside([lat, lng], getPanPadding(false))` for the selected castle. Renders `null`.

### `CastleMarker` (changed)

- Adds `eventHandlers={{ click: () => select(castle.id) }}` to the react-leaflet `Marker`. The
  existing Leaflet popup stays (see plan.md Open decisions).
