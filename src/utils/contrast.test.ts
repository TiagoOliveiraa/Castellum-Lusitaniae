import { describe, expect, it } from 'vitest';
import { contrastRatio, relativeLuminance } from './contrast';

describe('relativeLuminance', () => {
  it('is 0 for black and 1 for white', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 5);
  });
});

describe('contrastRatio', () => {
  it('is 21 for black on white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
  });

  it('is 1 for a colour on itself', () => {
    expect(contrastRatio('#c9a84c', '#c9a84c')).toBeCloseTo(1, 5);
  });

  it('does not depend on argument order', () => {
    expect(contrastRatio('#c9a84c', '#1a1209')).toBeCloseTo(
      contrastRatio('#1a1209', '#c9a84c'),
      10
    );
  });

  it('keeps the gold title above WCAG AA on the dark ground', () => {
    expect(contrastRatio('#c9a84c', '#1a1209')).toBeGreaterThanOrEqual(4.5);
  });
});
