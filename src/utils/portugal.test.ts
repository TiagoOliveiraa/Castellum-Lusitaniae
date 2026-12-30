import { describe, expect, it } from 'vitest';
import { useCastleStore } from '../store/useCastleStore';
import {
  isInPortugal,
  PORTUGAL_BOUNDS,
  PORTUGAL_MASK,
  PORTUGAL_OUTLINE,
  PORTUGAL_WATERLINES,
} from './portugal';

describe('Portugal outline', () => {
  it('contains every castle in the game', () => {
    const outside = useCastleStore
      .getState()
      .castles.filter(({ coordinates }) => !isInPortugal(coordinates.lat, coordinates.lng))
      .map((castle) => castle.name);

    expect(outside).toEqual([]);
  });

  it('leaves neighbouring places and the sea outside', () => {
    expect(isInPortugal(42.24, -8.72)).toBe(false);
    expect(isInPortugal(38.88, -6.97)).toBe(false);
    expect(isInPortugal(39.5, -10.5)).toBe(false);
  });
});

describe('Portugal mask', () => {
  it('covers the world and leaves Portugal as the only hole', () => {
    const [world, ...holes] = PORTUGAL_MASK;

    expect(world).toHaveLength(4);
    expect(holes).toEqual([PORTUGAL_OUTLINE]);
  });

  it('keeps the decorative coast lines outside Portugal', () => {
    for (const [lat, lng] of PORTUGAL_WATERLINES.flat()) {
      expect(isInPortugal(lat, lng)).toBe(false);
    }
  });

  it('limits panning to an area that includes the whole outline', () => {
    const [[south, west], [north, east]] = PORTUGAL_BOUNDS;

    for (const [lat, lng] of PORTUGAL_OUTLINE) {
      expect(lat > south && lat < north && lng > west && lng < east).toBe(true);
    }
  });
});
