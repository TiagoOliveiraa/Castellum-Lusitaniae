import { describe, it, expect } from 'vitest';
import { calculateXp } from './xp';
import { HistoricalPeriod } from '../store/types';
import type { Castle } from '../store';

function makeCastle(difficulty: Castle['difficulty'], period: HistoricalPeriod): Castle {
  return {
    id: 'test',
    name: 'Test Castle',
    slug: 'test-castle',
    coordinates: { lat: 0, lng: 0 },
    region: 'Norte' as Castle['region'],
    district: 'Test',
    period,
    description: '',
    curiosities: [],
    images: [],
    difficulty,
    visitDuration: 60,
    accessibility: false,
    openingHours: {},
    conservationState: 'Conservado' as Castle['conservationState'],
  };
}

describe('calculateXp', () => {
  it('fácil + Romano = 125', () => {
    expect(calculateXp(makeCastle('fácil', HistoricalPeriod.Romano))).toBe(125);
  });

  it('moderado + Mouro = 175', () => {
    expect(calculateXp(makeCastle('moderado', HistoricalPeriod.Mouro))).toBe(175);
  });

  it('difícil + MedievalAfonsinismo = 250', () => {
    expect(calculateXp(makeCastle('difícil', HistoricalPeriod.MedievalAfonsinismo))).toBe(250);
  });

  it('difícil + MedievalRecrutas = 250', () => {
    expect(calculateXp(makeCastle('difícil', HistoricalPeriod.MedievalRecrutas))).toBe(250);
  });

  it('fácil + Manuelino = 75', () => {
    expect(calculateXp(makeCastle('fácil', HistoricalPeriod.Manuelino))).toBe(75);
  });

  it('fácil + Moderno = 60 (valor mínimo possível)', () => {
    expect(calculateXp(makeCastle('fácil', HistoricalPeriod.Moderno))).toBe(60);
  });

  it('difícil + Romano = 275 (valor máximo possível)', () => {
    expect(calculateXp(makeCastle('difícil', HistoricalPeriod.Romano))).toBe(275);
  });
});
