import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CastleImage } from './CastleImage';

describe('CastleImage', () => {
  it('renders an img with the source and alt text', () => {
    const html = renderToStaticMarkup(
      <CastleImage src="https://images.example.com/guimaraes.jpg" alt="Castelo de Guimarães" />
    );
    expect(html).toContain('<img');
    expect(html).toContain('src="https://images.example.com/guimaraes.jpg"');
    expect(html).toContain('alt="Castelo de Guimarães"');
    expect(html).not.toContain('castle-image-placeholder');
  });

  it('renders a placeholder and no img when there is no source', () => {
    const html = renderToStaticMarkup(<CastleImage alt="Castelo de Guimarães" />);
    expect(html).toContain('data-testid="castle-image-placeholder"');
    expect(html).toContain('lucide-castle');
    expect(html).not.toContain('<img');
  });
});
