import { ConservationState } from '../store/types';

export const PANEL_PALETTE = {
  ground: '#1a1209',
  title: '#c9a84c',
  text: '#e8d9b0',
  muted: '#b5a380',
} as const;

export const PANEL_SERIF = "'Libre Baskerville', Georgia, serif";

export const STATUS_COLOUR = {
  open: '#6fbf73',
  closed: '#d9534f',
  unknown: PANEL_PALETTE.text,
} as const;

export const CONSERVATION_COLOUR: Record<ConservationState, string> = {
  [ConservationState.Conservado]: '#8fb3d9',
  [ConservationState.Degradado]: '#e0a04a',
  [ConservationState.Ruina]: '#b5a38a',
};
