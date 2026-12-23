# Data Model: Castle Detail Sidebar

This feature adds no persisted data. It reads existing castle data and keeps one in-memory
selection.

## Existing entities (read-only here)

### Castle (`src/store/types.ts`)

| Field | Used for |
|---|---|
| `id`, `name`, `slug` | Selection key; title block |
| `district` | Shown with the name |
| `period` (`HistoricalPeriod`) | Period badge |
| `conservationState` (`ConservationState`) | Conservation badge and its colour |
| `description` | Body text |
| `curiosities: string[]` | Scroll list |
| `images: string[]` | Featured image (first entry); placeholder when empty or failing |
| `difficulty` | Access difficulty |
| `visitDuration` (minutes) | Estimated visit time |
| `website?: string` | Link, only when present |
| `openingHours` (per weekday; `{ open, close }` or absent) | Status, today's hours, next opening |
| `coordinates` | Map centring (`MapPanSync`) |

Note: `openingHours` keys are missing for some castles (13 of 30 have no entry for at least one
day). A missing entry means "no hours known for that day" (spec FR-018).

### Visit (`src/store/types.ts`, `castellum-visits`)

Read only, to compute the visit state for the title block (`getVisitState`, feature 001).

### Player XP

Not stored here. The XP to earn is computed with `calculateXp(castle)` (`src/utils/xp.ts`).

## New in-memory state

### CastleSelection (`useCastleSelectionStore`)

| Field | Type | Meaning |
|---|---|---|
| `castleId` | `string \| null` | The castle last clicked. Kept after closing, so the content does not blank during the slide-out. |
| `isOpen` | `boolean` | Whether the panel is shown. |

Transitions:

- `select(id)`: `castleId = id`, `isOpen = true`. Works from closed or open (switching castle, FR-023).
- `close()`: `isOpen = false`; `castleId` unchanged.
- Initial: `castleId = null`, `isOpen = false`. Not persisted, so a reload starts closed.

## Derived values

### OpeningStatus (`getOpeningStatus(hours, now)`)

Uses the device's local weekday and minute of day. Results:

| `kind` | Extra fields | Panel text (English) |
|---|---|---|
| `open` | `closesAt: "HH:MM"` | "Open · closes at HH:MM" (green) |
| `closed` | `opens: { dayOffset, time }` | "Closed · opens today at HH:MM" (dayOffset 0), "Closed · opens tomorrow at HH:MM" (1), "Closed · opens on <weekday> at HH:MM" (2–6) (red) |
| `unknown` | — | "Hours not available" (neutral) |

Rules:

1. Today's entry missing → `unknown` for the status line; the hours highlight shows the same text
   (FR-018). Other days still count when looking ahead.
2. Entry `{ open: "00:00", close: "23:59" }` → open all day; `closesAt = "23:59"`.
3. Open when `open <= t < close` (minutes), so the exact closing minute is closed.
4. Closed → look ahead from today for the first day (0–6 days ahead) with an entry, and for day 0
   only use an opening time later than `t`. If none within 7 days → `unknown`.
5. Times are strings "HH:MM" in the data; compared as minutes since midnight.

### Status colour

| Kind | Colour | Use |
|---|---|---|
| `open` | `#6fbf73` (green) | Status text and dot |
| `closed` | `#d9534f` (red) | Status text and dot |
| `unknown` | Panel text colour `#e8d9b0` | Neutral |

### ConservationColour

| `ConservationState` | Colour | Notes |
|---|---|---|
| `Conservado` | `#8fb3d9` (steel blue) | Not green or red (FR-007) |
| `Degradado` | `#e0a04a` (amber) | Not green or red |
| `Ruína` | `#b5a38a` (weathered stone) | Not green or red |

### Layout

| Value | Rule |
|---|---|
| `PHONE_BREAKPOINT_PX` | 768. Phone when width < 768 (`isPhoneWidth`). |
| Desktop panel width | 400 px (FR-002) |
| Pan padding (desktop) | `{ paddingBottomRight: [400, 0] }`; `null` on phone (`getPanPadding`) |

### Difficulty and visit time labels

| Field | Shown as |
|---|---|
| `difficulty` | Capitalised: "Easy", "Moderate", "Hard" |
| `visitDuration` | "About N min" |

Dataset check: difficulty `fácil`/`moderado`/`difícil`; conservation: 29 `Conservado`, 1 `Ruína`,
0 `Degradado`; periods: 5 values.
