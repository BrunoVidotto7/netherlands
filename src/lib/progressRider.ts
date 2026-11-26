import { clampUnit } from './clampUnit';

/** Full wheel turns over the whole visit, so the wheels roll with the distance scrolled. */
export const RIDER_WHEEL_TURNS = 36;

export { clampUnit as clampProgress } from './clampUnit';

export function riderWheelDegrees(progress: number, reducedMotion: boolean): number {
  return reducedMotion ? 0 : clampUnit(progress) * RIDER_WHEEL_TURNS * 360;
}
