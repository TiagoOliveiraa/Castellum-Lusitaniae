// Medieval palette shared with the map controls in Map.tsx (gold on dark brown). Text colours
// meet WCAG AA (4.5:1) against the popup ground; see CastlePopupContent.test.tsx.
export const POPUP_PALETTE = {
  background: '#1a1209',
  title: '#c9a84c',
  label: '#e8d9b0',
} as const;

export const PARCHMENT_PALETTE = {
  paper: '#dfc79a',
  land: '#f6ead0',
  ink: '#4a2f14',
} as const;
