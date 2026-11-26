/** Clamps finite numbers to [0, 1]; non-finite values map to 0. */
export function clampUnit(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}
