import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement, type ReactNode } from 'react';
import { useCastleStore } from '../store/useCastleStore';
import { ConservationState } from '../store/types';
import { useVisitStore } from '../store/useVisitStore';
import { CastleMarkerList, CastleMarkers } from './CastleMarkers';

// Leaflet cannot load in the Node test environment; see CastleMarker.test.tsx and research.md R1.
type StandInIcon = { options: { className: string; iconSize: [number, number] } };

vi.mock('leaflet', () => ({
  default: {
    divIcon: (options: StandInIcon['options']) => ({ options }),
  },
}));

vi.mock('react-leaflet', () => ({
  Marker: (props: { icon: StandInIcon; title: string; children?: ReactNode }) =>
    createElement(
      'div',
      {
        'data-testid': 'marker',
        'data-icon-key': props.icon.options.className,
        'data-icon-size': props.icon.options.iconSize.join(','),
        title: props.title,
      },
      props.children
    ),
  Popup: (props: { children?: ReactNode }) =>
    createElement('div', { 'data-testid': 'popup' }, props.children),
}));

const castles = () => useCastleStore.getState().castles;

describe('CastleMarkers (container)', () => {
  beforeEach(() => {
    useVisitStore.setState({ visited: [] });
  });

  it('renders exactly one marker per castle (30)', () => {
    const html = renderToStaticMarkup(<CastleMarkers />);
    expect(html.match(/data-testid="marker"/g)).toHaveLength(30);
  });

  it('starts with every castle as not visited when there are no visits', () => {
    const html = renderToStaticMarkup(<CastleMarkers />);
    expect(html.match(/data-icon-key="[^"]*-nao-visitado-\d"/g)).toHaveLength(30);
    expect(html).not.toMatch(/data-icon-key="[a-z]+-visitado-\d"/);
  });
});

describe('CastleMarkerList visit state (US2)', () => {
  it('shows a visited castle with the visitado icon and the rest as not visited', () => {
    const html = renderToStaticMarkup(
      <CastleMarkerList castles={castles()} visitedIds={new Set(['1'])} />
    );

    expect(html.match(/data-icon-key="[a-z]+-visitado-\d"/g)).toHaveLength(1);
    expect(html.match(/data-icon-key="[a-z]+-nao-visitado-\d"/g)).toHaveLength(29);
  });

  it('shows the new visited marker when the visited set grows (FR-005)', () => {
    const before = renderToStaticMarkup(
      <CastleMarkerList castles={castles()} visitedIds={new Set(['1'])} />
    );
    const after = renderToStaticMarkup(
      <CastleMarkerList castles={castles()} visitedIds={new Set(['1', '2'])} />
    );

    expect(before.match(/data-icon-key="[a-z]+-visitado-\d"/g)).toHaveLength(1);
    expect(after.match(/data-icon-key="[a-z]+-visitado-\d"/g)).toHaveLength(2);
    expect(after.match(/data-icon-key="[a-z]+-nao-visitado-\d"/g)).toHaveLength(28);
  });

  it('still renders 30 markers when a visited id matches no castle', () => {
    const html = renderToStaticMarkup(
      <CastleMarkerList castles={castles()} visitedIds={new Set(['999'])} />
    );
    expect(html.match(/data-testid="marker"/g)).toHaveLength(30);
    expect(html).not.toMatch(/data-icon-key="[a-z]+-visitado-\d"/);
  });
});

describe('CastleMarkerList conservation and difficulty (US4)', () => {
  const all = () => useCastleStore.getState().castles;

  it('uses the ruins artwork for the castle in ruins', () => {
    const ruin = all().find((c) => c.conservationState === ConservationState.Ruina);
    if (!ruin) throw new Error('dataset has no castle in ruins');
    const html = renderToStaticMarkup(<CastleMarkerList castles={[ruin]} visitedIds={new Set()} />);
    expect(html).toMatch(/data-icon-key="ruinas-nao-visitado-\d"/);
  });

  it.each([
    ['fácil', '32,42'],
    ['moderado', '40,52'],
    ['difícil', '54,70'],
  ] as const)('sizes a %s castle as %s', (difficulty, expectedSize) => {
    const castle = all().find((c) => c.difficulty === difficulty);
    if (!castle) throw new Error(`dataset has no ${difficulty} castle`);
    const html = renderToStaticMarkup(<CastleMarkerList castles={[castle]} visitedIds={new Set()} />);
    expect(html).toContain(`data-icon-size="${expectedSize}"`);
  });
});
