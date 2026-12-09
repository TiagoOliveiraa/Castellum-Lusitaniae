import { describe, expect, it } from 'vitest';
import type { Castle } from '../store/types';
import {
  ConservationState,
  HistoricalPeriod,
  Region,
} from '../store/types';
import {
  getConservationKey,
  getMarkerSize,
  getMarkerSpec,
  distanceInMeters,
  getVisitState,
  getVisitStateLabel,
  NEARBY_DISTANCE_M,
} from './markers';

const makeCastle = (overrides: Partial<Castle> = {}): Castle => ({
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
  ...overrides,
});

describe('getConservationKey', () => {
  it('maps each conservation state to its artwork key', () => {
    expect(getConservationKey(ConservationState.Conservado)).toBe('conservado');
    expect(getConservationKey(ConservationState.Degradado)).toBe('degradado');
    expect(getConservationKey(ConservationState.Ruina)).toBe('ruinas');
  });
});

describe('getMarkerSize', () => {
  it('returns the size and anchors for each difficulty', () => {
    expect(getMarkerSize('fácil')).toEqual({
      size: [32, 42],
      iconAnchor: [16, 40],
      popupAnchor: [0, -40],
    });
    expect(getMarkerSize('moderado')).toEqual({
      size: [40, 52],
      iconAnchor: [20, 50],
      popupAnchor: [0, -50],
    });
    expect(getMarkerSize('difícil')).toEqual({
      size: [54, 70],
      iconAnchor: [27, 67],
      popupAnchor: [0, -67],
    });
  });

  it('keeps the smallest marker at least 32px wide for tapping on a phone', () => {
    expect(getMarkerSize('fácil').size[0]).toBeGreaterThanOrEqual(32);
  });
});

describe('getVisitStateLabel', () => {
  it('returns the pt-PT label for each visit state', () => {
    expect(getVisitStateLabel('visitado')).toBe('Visitado');
    expect(getVisitStateLabel('nearby')).toBe('Perto de ti');
    expect(getVisitStateLabel('nao-visitado')).toBe('Por visitar');
  });
});

describe('getMarkerSpec', () => {
  it('builds the full marker spec for a visited castle', () => {
    const spec = getMarkerSpec(makeCastle(), 'visitado');

    expect(spec.iconKey).toBe('conservado-visitado-2');
    expect(spec.iconUrl).toEqual(expect.any(String));
    expect(spec.iconUrl.length).toBeGreaterThan(0);
    expect(spec.size).toEqual([40, 52]);
    expect(spec.iconAnchor).toEqual([20, 50]);
    expect(spec.popupAnchor).toEqual([0, -50]);
    expect(spec.label).toBe('Castelo de Guimarães — Visitado');
  });

  it('uses the ruins artwork for a castle in ruins', () => {
    const spec = getMarkerSpec(
      makeCastle({ conservationState: ConservationState.Ruina }),
      'nao-visitado'
    );
    expect(spec.iconKey.startsWith('ruinas-nao-visitado-')).toBe(true);
  });

  it('gives different icon keys to different visit states of the same castle', () => {
    const visited = getMarkerSpec(makeCastle(), 'visitado');
    const notVisited = getMarkerSpec(makeCastle(), 'nao-visitado');
    expect(visited.iconKey).not.toBe(notVisited.iconKey);
    expect(visited.iconUrl).not.toBe(notVisited.iconUrl);
  });
});

describe('getVisitState (without location)', () => {
  it('returns visitado when the castle id is in the visited set', () => {
    const castle = makeCastle({ id: '1' });
    expect(getVisitState(castle, new Set(['1']))).toBe('visitado');
  });

  it('returns nao-visitado when the castle id is not in the visited set', () => {
    const castle = makeCastle({ id: '1' });
    expect(getVisitState(castle, new Set(['2']))).toBe('nao-visitado');
  });

  it('returns nao-visitado for every castle when nothing is visited', () => {
    expect(getVisitState(makeCastle({ id: '1' }), new Set())).toBe('nao-visitado');
  });

  it('ignores visited ids that match no castle', () => {
    const castle = makeCastle({ id: '1' });
    expect(getVisitState(castle, new Set(['999']))).toBe('nao-visitado');
  });
});

describe('distanceInMeters', () => {
  it('returns 0 for the same point', () => {
    expect(distanceInMeters({ lat: 41.4478, lng: -8.2902 }, { lat: 41.4478, lng: -8.2902 })).toBe(0);
  });

  it('returns about 15.7 km from Guimarães to Braga city centre', () => {
    const d = distanceInMeters({ lat: 41.4478, lng: -8.2902 }, { lat: 41.5454, lng: -8.4265 });
    expect(d).toBeGreaterThan(15700 * 0.98);
    expect(d).toBeLessThan(15700 * 1.02);
  });
});

describe('NEARBY_DISTANCE_M', () => {
  it('is 1000 metres', () => {
    expect(NEARBY_DISTANCE_M).toBe(1000);
  });
});

describe('getVisitState (with location)', () => {
  const guimaraes = makeCastle({ id: '1', coordinates: { lat: 41.4478, lng: -8.2902 } });

  it('returns nearby when the player is within 1000 m of an unvisited castle', () => {
    // ~556 m north of the castle
    const near = { lat: 41.4528, lng: -8.2902 };
    expect(getVisitState(guimaraes, new Set(), near)).toBe('nearby');
  });

  it('returns nao-visitado when the player is more than 1000 m away', () => {
    // ~2.2 km north of the castle
    const far = { lat: 41.4678, lng: -8.2902 };
    expect(getVisitState(guimaraes, new Set(), far)).toBe('nao-visitado');
  });

  it('returns visitado when the castle is both visited and nearby (visited wins)', () => {
    const near = { lat: 41.4528, lng: -8.2902 };
    expect(getVisitState(guimaraes, new Set(['1']), near)).toBe('visitado');
  });
});
