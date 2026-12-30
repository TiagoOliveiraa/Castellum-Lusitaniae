import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MapPanSync } from './MapPanSync';

vi.mock('react-leaflet', () => ({
  useMap: () => ({ panInside: () => undefined }),
}));

describe('MapPanSync', () => {
  it('renders nothing into the page', () => {
    expect(renderToStaticMarkup(<MapPanSync />)).toBe('');
  });

  it('is exported as a component', () => {
    expect(typeof MapPanSync).toBe('function');
  });
});
