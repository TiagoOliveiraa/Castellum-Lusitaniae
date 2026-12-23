import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CastlePopupContent } from './CastlePopupContent';
import { POPUP_PALETTE } from '../utils/mapPalette';
import { contrastRatio } from '../utils/contrast';

describe('CastlePopupContent', () => {
  it('shows the castle name and the "Not visited" label for an unvisited castle', () => {
    const html = renderToStaticMarkup(
      <CastlePopupContent name="Castelo de Guimarães" visitState="nao-visitado" />
    );

    expect(html).toContain('<h');
    expect(html).toContain('Castelo de Guimarães');
    expect(html).toContain('Not visited');
  });

  it('shows "Visited" for a visited castle', () => {
    const html = renderToStaticMarkup(
      <CastlePopupContent name="Castelo de Guimarães" visitState="visitado" />
    );
    expect(html).toContain('Visited');
  });

  it('uses the medieval palette colours for the title and label', () => {
    const html = renderToStaticMarkup(
      <CastlePopupContent name="Castelo de Guimarães" visitState="visitado" />
    );
    expect(html).toContain(POPUP_PALETTE.title);
    expect(html).toContain(POPUP_PALETTE.label);
  });

  it('keeps title and label text at WCAG AA contrast (4.5:1) on the popup ground', () => {
    expect(contrastRatio(POPUP_PALETTE.title, POPUP_PALETTE.background)).toBeGreaterThanOrEqual(
      4.5
    );
    expect(contrastRatio(POPUP_PALETTE.label, POPUP_PALETTE.background)).toBeGreaterThanOrEqual(
      4.5
    );
  });
});
