import { describe, expect, it } from 'vitest';
import { RIDER_WHEEL_TURNS, clampProgress, riderWheelDegrees } from '../progressRider';

describe('clampProgress', () => {
  it('keeps progress finite and inside [0, 1]', () => {
    expect(clampProgress(-1)).toBe(0);
    expect(clampProgress(2)).toBe(1);
    expect(clampProgress(Number.NaN)).toBe(0);
    expect(clampProgress(0.42)).toBe(0.42);
  });
});

describe('riderWheelDegrees', () => {
  it('turns the wheels in proportion to the distance ridden', () => {
    expect(riderWheelDegrees(0.5, false)).toBe(0.5 * RIDER_WHEEL_TURNS * 360);
    const turns = [0, 0.25, 0.5, 1].map((progress) => riderWheelDegrees(progress, false));
    turns.slice(1).forEach((value, index) => expect(value).toBeGreaterThan(turns[index]));
  });

  it('keeps the wheels still under reduced motion', () => {
    expect(riderWheelDegrees(0.5, true)).toBe(0);
  });
});
