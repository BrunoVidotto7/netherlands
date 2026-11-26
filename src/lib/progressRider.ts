/** Full wheel turns over the whole visit, so the wheels roll with the distance scrolled. */
export const RIDER_WHEEL_TURNS = 36;

export function clampProgress(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

export function riderWheelDegrees(progress: number, reducedMotion: boolean): number {
  return reducedMotion ? 0 : clampProgress(progress) * RIDER_WHEEL_TURNS * 360;
}
