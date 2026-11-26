import { describe, expect, it } from 'vitest';
import { STARRY_FRAG_SRC, computeVeilWeights } from '../starryShader';

describe('computeVeilWeights', () => {
  it('is pure midnight with no tint and follows a single tint linearly', () => {
    expect(computeVeilWeights(0, 0)).toEqual({ midnight: 1, almond: 0, nightCafe: 0 });
    expect(computeVeilWeights(0, 0.8)).toEqual({
      midnight: expect.closeTo(0.2),
      almond: 0,
      nightCafe: 0.8,
    });
  });

  it('crossfades the Madrugada/Fevereiro overlap symmetrically, never negative, always summing to 1', () => {
    const cases = [
      [0.6, 0.6],
      [0.85, 0.8],
      [0.3, 0.9],
      [2, Number.NaN],
    ] as const;
    for (const [almond, nightCafe] of cases) {
      const weights = computeVeilWeights(almond, nightCafe);
      for (const value of Object.values(weights)) {
        expect(value).toBeGreaterThanOrEqual(0);
      }
      expect(weights.midnight + weights.almond + weights.nightCafe).toBeCloseTo(1, 10);
    }
    const even = computeVeilWeights(0.7, 0.7);
    expect(even.almond).toBeCloseTo(even.nightCafe, 10);
  });

  it('declares the Night Café uniform in the fragment shader with the same normalization', () => {
    expect(STARRY_FRAG_SRC).toContain('uniform float uNightCafeTint;');
    expect(STARRY_FRAG_SRC).toContain('float tintTotal = max(1.0, almondTint + cafeTint);');
    expect(STARRY_FRAG_SRC).toContain('float almondWeight = almondTint / tintTotal;');
    expect(STARRY_FRAG_SRC).toContain('float cafeWeight = cafeTint / tintTotal;');
    expect(STARRY_FRAG_SRC).toContain('midnightVeil * (1.0 - (almondTint + cafeTint) / tintTotal)');
  });
});
