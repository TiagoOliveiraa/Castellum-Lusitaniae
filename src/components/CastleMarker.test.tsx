import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement, type ReactNode } from 'react';
import type { Castle } from '../store/types';
import { ConservationState, HistoricalPeriod, Region } from '../store/types';
import { CastleMarker } from './CastleMarker';

// Leaflet cannot be loaded in the Vitest node environment (it reads document.documentElement),
// so both packages are replaced with lightweight stand-ins. See research.md R1.
type StandInIcon = {
  options: {
    className: string;
    iconSize: [number, number];
    iconAnchor: [number, number];
    html: string;
  };
};

vi.mock('leaflet', () => ({
  default: {
    divIcon: (options: StandInIcon['options']) => ({ options }),
  },
}));

vi.mock('react-leaflet', () => ({
  Marker: (props: {
    position: [number, number];
    title: string;
    icon: StandInIcon;
    eventHandlers?: { click?: () => void };
    children?: ReactNode;
  }) =>
    createElement(
      'div',
      {
        'data-testid': 'marker',
        'data-lat': props.position[0],
        'data-lng': props.position[1],
        'data-icon-key': props.icon.options.className,
        'data-icon-size': props.icon.options.iconSize.join(','),
        'data-icon-anchor': props.icon.options.iconAnchor.join(','),
        'data-has-click': typeof props.eventHandlers?.click === 'function',
        title: props.title,
      },
      createElement('div', { dangerouslySetInnerHTML: { __html: props.icon.options.html } }),
      props.children
    ),
}));

const guimaraes: Castle = {
  id: '1',
  name: 'Castelo de Guimarães',
  slug: 'castelo-de-guimaraes',
  coordinates: { lat: 41.4478, lng: -8.2902 },
  region: Region.Norte,
  district: 'Braga',
  period: HistoricalPeriod.MedievalRecrutas,
  description: '',
  curiosities: [],
  images: [],
  difficulty: 'moderado',
  visitDuration: 60,
  accessibility: false,
  openingHours: {},
  conservationState: ConservationState.Conservado,
};

describe('CastleMarker', () => {
  it('places one marker at the castle coordinates with the spec label as title', () => {
    const html = renderToStaticMarkup(
      <CastleMarker castle={guimaraes} visitState="nao-visitado" />
    );

    expect(html.match(/data-testid="marker"/g)).toHaveLength(1);
    expect(html).toContain('data-lat="41.4478"');
    expect(html).toContain('data-lng="-8.2902"');
    expect(html).toContain('title="Castelo de Guimarães — Not visited"');
  });

  it('renders no Leaflet popup, because the detail panel is the only surface', () => {
    const html = renderToStaticMarkup(
      <CastleMarker castle={guimaraes} visitState="nao-visitado" />
    );

    expect(html).not.toContain('castellum-popup');
    expect(html).not.toContain('data-testid="popup"');
  });

  it('wires a click handler on the marker so clicking it selects the castle', () => {
    const html = renderToStaticMarkup(
      <CastleMarker castle={guimaraes} visitState="nao-visitado" />
    );

    expect(html).toContain('data-has-click="true"');
  });

  it('builds a divIcon with the size and anchors for the castle difficulty', () => {
    const html = renderToStaticMarkup(
      <CastleMarker castle={guimaraes} visitState="nao-visitado" />
    );

    // 'moderado' → 40×52, anchor (20, 50)
    expect(html).toContain('data-icon-size="40,52"');
    expect(html).toContain('data-icon-anchor="20,50"');
  });

  it('uses an <img> with the artwork, an accessible alt, and a fallback on error', () => {
    const html = renderToStaticMarkup(
      <CastleMarker castle={guimaraes} visitState="nao-visitado" />
    );

    // The icon HTML is injected from the stand-in; the raw markup is visible in the output.
    expect(html).toContain('<img');
    expect(html).toContain('alt="Castelo de Guimarães — Not visited"');
    expect(html).toContain('src="');
    expect(html).toContain('onerror=');
  });
});
