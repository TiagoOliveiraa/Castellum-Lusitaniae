import { describe, expect, it } from 'vitest';
import { MARKER_ARTWORK } from './markerArtwork';

const CONSERVATION_KEYS = ['conservado', 'degradado', 'ruinas'] as const;
const VISIT_STATES = ['visitado', 'nearby', 'nao-visitado'] as const;

describe('MARKER_ARTWORK', () => {
  it('has an artwork URL for all 9 conservation × visit combinations', () => {
    for (const conservation of CONSERVATION_KEYS) {
      for (const visit of VISIT_STATES) {
        const url = MARKER_ARTWORK[conservation][visit];
        expect(typeof url).toBe('string');
        expect(url.length).toBeGreaterThan(0);
      }
    }
  });

  it('uses a different file for each of the 9 combinations', () => {
    const urls = CONSERVATION_KEYS.flatMap((c) => VISIT_STATES.map((v) => MARKER_ARTWORK[c][v]));
    expect(new Set(urls).size).toBe(9);
  });
});
