import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CastleBadge } from './CastleBadge';

describe('CastleBadge', () => {
  it('renders its label as text', () => {
    const html = renderToStaticMarkup(
      <CastleBadge label="Medieval - Reconquista" colour="#8fb3d9" />
    );
    expect(html).toContain('Medieval - Reconquista');
  });

  it('sets the colour as the text colour', () => {
    const html = renderToStaticMarkup(<CastleBadge label="Conservado" colour="#8fb3d9" />);
    expect(html).toContain('color:#8fb3d9');
  });
});
