import { describe, expect, it } from 'vitest';
import {
  BEAT_MS, PULSE_PERIOD_MS, PULSE_RING_DELAYS_MS, TECHNO_BPM, minPeakGapMs, pulsePeakTimesMs,
} from '../technoPulse';

describe('technoPulse timing (WCAG 2.3.1)', () => {
  it('breathes on a 124 BPM grid', () => {
    expect(TECHNO_BPM).toBe(124);
    expect(BEAT_MS).toBeCloseTo(483.87, 1);
    expect(PULSE_PERIOD_MS).toBeCloseTo(3 * BEAT_MS, 6);
  });

  it('never peaks 3 or more times per second across all rings combined', () => {
    expect(minPeakGapMs(PULSE_PERIOD_MS, PULSE_RING_DELAYS_MS)).toBeGreaterThanOrEqual(1000 / 3 + 1);
    const peaksPerSecond = (pulsePeakTimesMs(PULSE_PERIOD_MS, PULSE_RING_DELAYS_MS).length * 1000) / PULSE_PERIOD_MS;
    expect(peaksPerSecond).toBeLessThan(3);
  });

  it('detects clustered peaks so a future tweak cannot sneak a strobe in', () => {
    expect(minPeakGapMs(900, [0, 100, 450])).toBe(100);
    expect(pulsePeakTimesMs(900, [0, 900, -450])).toEqual([0, 450]);
    expect(minPeakGapMs(900, [0])).toBe(900);
  });
});
