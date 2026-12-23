# Quickstart: verify Castle Detail Sidebar

## Prerequisites

- Node.js 18+, `npm install` run.
- `npm run dev` running on a local port.
- Feature 001 (castle map markers) merged on this branch.

## 1. Automated checks

```bash
npm run lint
npm run test
npm run build
```

Expected: all pass. New tests cover `openingHours`, `detailLayout`, `contrast`, the palette, the
selection store, `useIsPhone`, and each new component.

## 2. Desktop panel (width ≥ 768 px)

1. Open the map. Click any castle marker.
2. The panel slides in from the right and is 400 px wide.
3. The map pans so the marker is visible to the left of the panel (no marker hidden behind it).
4. Click another marker: the panel shows the new castle, without closing.
5. Press the close button, or Escape: the panel slides out. Tab focus does not reach the closed
   panel.

## 3. Phone sheet (width < 768 px)

1. Resize or use device emulation below 768 px. Tap a castle marker.
2. A sheet slides up from the bottom and scrolls inside itself. The close button stays reachable.
3. Close it with the button.

## 4. Opening status

Use the castles in `src/data/castles.json` and check the device time:

- Castelo de Guimarães (Mon–Sun 10:00–18:00): at 12:00 → "Open · closes at 18:00", green. At 19:00
  → "Closed · opens tomorrow at 10:00", red.
- A castle with no entry for today: "Hours not available", no green or red.
- Exactly 18:00 for a castle closing at 18:00: "Closed".
- A castle with `00:00`–`23:59` on that day: "Open · closes at 23:59".
- Leave the panel open across the closing minute: the status changes within 30 s, without a reload.

## 5. Visual and content checks

- Featured image, name, district, period badge, conservation badge (colour not green or red).
- Curiosities list with a scroll icon.
- Difficulty and visit time; XP matches `calculateXp` for that castle (e.g. moderado + Reconquista
  = 150 XP).
- Check-in button: visible, disabled, labelled "Coming soon".
- Website link: present for Guimarães (`castelodeguimaraes.pt`), absent for castles without one.
- Image failure: block the image URL in the browser's network tools; a placeholder appears and the
  rest of the panel is unaffected.

## 6. Reduced motion

Turn on "reduce motion" in the operating system. The panel appears and disappears without sliding.

## 7. Known limits

Interaction and animation are checked here by hand, not in automated tests (research R1).
