/**
 * Pure seeded utilities for the live handwritten Van Gogh margin letters:
 * deterministic PRNG, irregular line wrapping, ink/tremor variation, and
 * ~14-second fill-and-stop reveal durations.
 */

export type Rng = () => number;

export interface LineStyle {
  /** Left indent as a percentage of the block width (0–12). */
  indentPct: number;
  /** Line rotation in degrees (±1.4). */
  rotationDeg: number;
  /** Ink opacity (0.55–0.97), drifting lighter as the pen runs dry. */
  opacity: number;
  /** Font-size multiplier in em (0.92–1.07). */
  sizeFactor: number;
}

export interface CharJitter {
  /** Vertical offset in px (±0.9). */
  dy: number;
  /** Rotation in degrees (±4). */
  rotationDeg: number;
}

const between = (rng: Rng, min: number, max: number): number => min + rng() * (max - min);

/** Creates a deterministic mulberry32 generator returning values in [0, 1). */
export function createRng(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Estimates how many characters fit in `widthPx` for a cursive font of `fontPx`. */
export function estimateMaxChars(widthPx: number, fontPx: number, avgCharEm = 0.34): number {
  return Math.max(1, Math.floor(widthPx / (fontPx * avgCharEm)));
}

/**
 * Word-wraps `text` with an irregular target length per line, drawn from
 * `[minChars, maxChars]`, then truncates to `maxLines` (0 = unlimited).
 */
export function breakLines(
  text: string,
  charRange: readonly [minChars: number, maxChars: number],
  maxLines: number,
  rng: Rng,
): string[] {
  const [minChars, maxChars] = charRange;
  const words = text.split(/\s+/).filter((word) => word.length > 0);
  const lines: string[] = [];
  let current = '';
  let target = between(rng, minChars, maxChars);

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > target && current) {
      lines.push(current);
      current = word;
      target = between(rng, minChars, maxChars);
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);

  return maxLines > 0 && lines.length > maxLines ? lines.slice(0, maxLines) : lines;
}

/**
 * Random style of one written line, chaining ink drift across lines.
 */
export function lineStyle(rng: Rng, previousOpacity?: number): LineStyle {
  const base = previousOpacity ?? between(rng, 0.8, 0.95);
  const opacity =
    rng() < 0.25 ? between(rng, 0.85, 0.97) : Math.max(0.55, base - between(rng, 0.03, 0.09));

  return {
    indentPct: between(rng, 0, 12),
    rotationDeg: between(rng, -1.4, 1.4),
    opacity,
    sizeFactor: between(rng, 0.92, 1.07),
  };
}

/** Styles for `count` consecutive lines, chaining the ink drift. */
export function lineStyles(count: number, rng: Rng): LineStyle[] {
  const styles: LineStyle[] = [];
  let previous: number | undefined;

  for (let i = 0; i < count; i += 1) {
    const style = lineStyle(rng, previous);
    styles.push(style);
    previous = style.opacity;
  }

  return styles;
}

/** Per-character jitter (subtle vertical offset and rotation). */
export function charJitter(rng: Rng): CharJitter {
  return {
    dy: between(rng, -0.9, 0.9),
    rotationDeg: between(rng, -4, 4),
  };
}

/** Pause after finishing a line before the pen starts the next (150–450 ms). */
export function linePauseMs(rng: Rng): number {
  return between(rng, 150, 450);
}

/**
 * Reveal duration in ms of each line. Writing speed is at least `minCps`
 * characters per second, raised if needed so the whole block (excluding pauses)
 * finishes within `maxTotalMs` (default 14000 ms for ~14s fill-and-stop).
 */
export function writingDurations(
  lines: readonly string[],
  minCps = 7,
  maxTotalMs = 14000,
): number[] {
  const chars = lines.reduce((sum, line) => sum + line.length, 0);
  const safeMaxSeconds = Math.max(0.001, maxTotalMs / 1000);
  const cps = Math.max(minCps, chars / safeMaxSeconds);
  return lines.map((line) => (line.length / cps) * 1000);
}
