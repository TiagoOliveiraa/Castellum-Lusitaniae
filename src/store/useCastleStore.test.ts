import { describe, expect, it } from 'vitest';
import castlesData from '../data/castles.json';
import { useCastleStore } from './useCastleStore';

describe('useCastleStore initial castles', () => {
  it('starts with all 30 castles from castles.json', () => {
    const castles = useCastleStore.getState().castles;
    expect(castles).toHaveLength(30);
    expect(castles.map((c) => c.id)).toEqual(castlesData.map((c) => c.id));
  });

  it('gives every castle numeric coordinates', () => {
    for (const castle of useCastleStore.getState().castles) {
      expect(typeof castle.coordinates.lat).toBe('number');
      expect(typeof castle.coordinates.lng).toBe('number');
    }
  });
});
