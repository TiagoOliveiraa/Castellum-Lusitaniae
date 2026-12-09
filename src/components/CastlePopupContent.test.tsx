import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CastlePopupContent } from './CastlePopupContent';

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
});
