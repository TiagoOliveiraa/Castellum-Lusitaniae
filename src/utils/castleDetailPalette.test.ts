import { describe, expect, it } from 'vitest';
import { contrastRatio } from './contrast';
import { CONSERVATION_COLOUR, PANEL_PALETTE, STATUS_COLOUR } from './castleDetailPalette';
import { ConservationState } from '../store/types';

const hueOf = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return 0;
  const sector =
    max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return (sector * 60 + 360) % 360;
};

const conservationColours = Object.values(ConservationState).map(
  (state) => CONSERVATION_COLOUR[state]
);

describe('castleDetailPalette contrast', () => {
  it('keeps the title and body text at WCAG AA on the panel ground', () => {
    expect(contrastRatio(PANEL_PALETTE.title, PANEL_PALETTE.ground)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(PANEL_PALETTE.text, PANEL_PALETTE.ground)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(PANEL_PALETTE.muted, PANEL_PALETTE.ground)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps the open and closed colours at WCAG AA on the panel ground', () => {
    expect(contrastRatio(STATUS_COLOUR.open, PANEL_PALETTE.ground)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(STATUS_COLOUR.closed, PANEL_PALETTE.ground)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps every conservation colour at WCAG AA on the panel ground', () => {
    for (const colour of conservationColours) {
      expect(contrastRatio(colour, PANEL_PALETTE.ground)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('castleDetailPalette hues', () => {
  it('keeps conservation colours out of the green and red status hues', () => {
    for (const colour of conservationColours) {
      const hue = hueOf(colour);
      expect(hue < 75 || hue > 165).toBe(true);
      expect(hue >= 20 && hue <= 340).toBe(true);
    }
  });
});
