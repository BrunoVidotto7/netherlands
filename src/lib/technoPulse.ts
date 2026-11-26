/** Silent techno breath: timing for the Madrugada pulse rings (WCAG 2.3.1 safe). */
export const TECHNO_BPM = 124;
export const BEAT_MS = 60_000 / TECHNO_BPM;
export const PULSE_RING_COUNT = 3;
export const PULSE_PERIOD_MS = PULSE_RING_COUNT * BEAT_MS;
export const PULSE_RING_DELAYS_MS: readonly number[] = Array.from({ length: PULSE_RING_COUNT }, (_, i) => i * BEAT_MS);
export const PULSE_STROKE_OPACITY = { calm: 0.55, intensified: 0.85 } as const;

/** Sorted distinct peak phases in [0, periodMs) for rings sharing one keyframe. */
export function pulsePeakTimesMs(periodMs: number, delaysMs: readonly number[]): number[] {
  const phases = delaysMs.map((delay) => Math.round((((delay % periodMs) + periodMs) % periodMs) * 1000) / 1000);
  return [...new Set(phases)].sort((a, b) => a - b);
}

/** Smallest circular gap between aggregate peaks; one peak means one per period. */
export function minPeakGapMs(periodMs: number, delaysMs: readonly number[]): number {
  const peaks = pulsePeakTimesMs(periodMs, delaysMs);
  return Math.min(...peaks.map((peak, i) => (i + 1 < peaks.length ? peaks[i + 1] : peaks[0] + periodMs) - peak));
}
