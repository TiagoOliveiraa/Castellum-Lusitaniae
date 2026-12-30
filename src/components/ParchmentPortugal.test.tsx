import type { CSSProperties, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ParchmentPortugal } from './ParchmentPortugal';
import { contrastRatio } from '../utils/contrast';
import { PARCHMENT_PALETTE } from '../utils/mapPalette';
import { PORTUGAL_WATERLINES } from '../utils/portugal';

type PaneProps = { name: string; style: CSSProperties; children: ReactNode };
type PolygonProps = { pathOptions: { color?: string; fillColor?: string } };

vi.mock('leaflet', () => ({ default: { svg: () => ({}) } }));
vi.mock('react-leaflet', () => ({
  Pane: ({ name, style, children }: PaneProps) => (
    <div id={name} style={style}>
      {children}
    </div>
  ),
  Polygon: ({ pathOptions }: PolygonProps) => (
    <i data-fill={pathOptions.fillColor} data-stroke={pathOptions.color} />
  ),
}));

const LEAFLET_TILE_Z_INDEX = 200;

describe('ParchmentPortugal', () => {
  const html = renderToStaticMarkup(<ParchmentPortugal />);
  const zIndexOf = (pane: string) =>
    Number(html.match(new RegExp(`id="${pane}" style="z-index:(\\d+)`))?.[1]);

  it('puts the land under the road tiles and the paper over them', () => {
    expect(zIndexOf('portugalLand')).toBeLessThan(LEAFLET_TILE_Z_INDEX);
    expect(zIndexOf('parchmentPaper')).toBeGreaterThan(LEAFLET_TILE_Z_INDEX);
  });

  it('lets clicks through to the map', () => {
    expect(html.match(/pointer-events:none/g)).toHaveLength(2);
  });

  it('draws the paper, the coast lines and the border', () => {
    expect(html).toContain(`data-fill="${PARCHMENT_PALETTE.paper}"`);
    expect(html.match(/data-stroke=/g)).toHaveLength(PORTUGAL_WATERLINES.length + 1);
  });

  it('draws the border in an ink that stands out from the land and the paper', () => {
    expect(contrastRatio(PARCHMENT_PALETTE.ink, PARCHMENT_PALETTE.land)).toBeGreaterThanOrEqual(
      4.5
    );
    expect(contrastRatio(PARCHMENT_PALETTE.ink, PARCHMENT_PALETTE.paper)).toBeGreaterThanOrEqual(
      4.5
    );
  });
});
