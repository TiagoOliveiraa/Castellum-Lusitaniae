import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CastlePopupContent } from './CastlePopupContent';
import { POPUP_PALETTE } from '../utils/mapPalette';

// WCAG relative luminance and contrast ratio, for checking text colours against the popup ground.
const luminance = (hex: string) => {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrastRatio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe('CastlePopupContent', () => {
  it('shows the castle name and the "Por visitar" label for an unvisited castle', () => {
    const html = renderToStaticMarkup(
      <CastlePopupContent name="Castelo de Guimarães" visitState="nao-visitado" />
    );

    expect(html).toContain('<h');
    expect(html).toContain('Castelo de Guimarães');
    expect(html).toContain('Por visitar');
  });

  it('shows "Visitado" for a visited castle', () => {
    const html = renderToStaticMarkup(
      <CastlePopupContent name="Castelo de Guimarães" visitState="visitado" />
    );
    expect(html).toContain('Visitado');
  });

  it('uses the medieval palette colours for the title and label', () => {
    const html = renderToStaticMarkup(
      <CastlePopupContent name="Castelo de Guimarães" visitState="visitado" />
    );
    expect(html).toContain(POPUP_PALETTE.title);
    expect(html).toContain(POPUP_PALETTE.label);
  });

  it('keeps title and label text at WCAG AA contrast (4.5:1) on the popup ground', () => {
    expect(contrastRatio(POPUP_PALETTE.title, POPUP_PALETTE.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(POPUP_PALETTE.label, POPUP_PALETTE.background)).toBeGreaterThanOrEqual(4.5);
  });
});
