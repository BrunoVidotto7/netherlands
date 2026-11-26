export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RunawayInput {
  arenaWidth: number;
  arenaHeight: number;
  buttonWidth: number;
  buttonHeight: number;
  /** Bounding rect of the "Sim" button, relative to the arena's top-left corner. */
  avoidRect: Rect;
  /** Current top-left of the "Não" button, relative to the arena. */
  currentPos: { x: number; y: number };
  padding?: number;
  /**
   * Corner radius of the rounded arena (e.g. `999px` pill / `48px` mobile). Adds a
   * horizontal inset so the pill never gets clipped by the arena's rounded ends.
   */
  cornerRadius?: number;
  avoidMargin?: number;
  minMove?: number;
  rng?: () => number;
}

interface Point {
  x: number;
  y: number;
}

interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** Everything needed to judge whether a candidate top-left position is acceptable. */
interface CandidateRules {
  buttonWidth: number;
  buttonHeight: number;
  forbidden: Rect;
  currentPos: Point;
  minMove: number;
}

const DEFAULT_PADDING = 12;
const DEFAULT_AVOID_MARGIN = 12;
const DEFAULT_MIN_MOVE = 48;
const MAX_RANDOM_SAMPLES = 40;

function finiteOrZero(value: number): number {
  return Number.isFinite(value) ? value : 0;
}

function resolveAxisBounds(
  arenaSize: number,
  buttonSize: number,
  padding: number,
): { min: number; max: number } {
  const usable = Math.max(0, finiteOrZero(arenaSize) - finiteOrZero(buttonSize));
  const safePad = Math.min(Math.max(0, finiteOrZero(padding)), usable / 2);
  return { min: safePad, max: usable - safePad };
}

/**
 * Minimum left/right inset that keeps a pill of `buttonHeight` (sitting `padding` from
 * the top or bottom edge) fully inside an arena whose corners are rounded by `cornerRadius`.
 */
function resolveRoundedInset(input: RunawayInput, padding: number): number {
  const arenaWidth = finiteOrZero(input.arenaWidth);
  const arenaHeight = finiteOrZero(input.arenaHeight);
  const radius = Math.min(finiteOrZero(input.cornerRadius ?? 0), arenaWidth / 2, arenaHeight / 2);
  const capRadius = Math.max(0, finiteOrZero(input.buttonHeight)) / 2;
  const capOffsetY = radius - padding - capRadius;
  if (radius <= 0 || capOffsetY <= 0) {
    return padding;
  }

  const reach = radius - capRadius;
  const reachSq = reach * reach - capOffsetY * capOffsetY;
  const capCenterX = reachSq > 0 ? radius - Math.sqrt(reachSq) : radius;
  return Math.max(padding, Math.ceil(capCenterX - capRadius));
}

function resolveBounds(input: RunawayInput, padding: number): Bounds {
  const x = resolveAxisBounds(input.arenaWidth, input.buttonWidth, resolveRoundedInset(input, padding));
  const y = resolveAxisBounds(input.arenaHeight, input.buttonHeight, padding);
  return { minX: x.min, maxX: x.max, minY: y.min, maxY: y.max };
}

function expandRect(rect: Rect, margin: number): Rect {
  const safeMargin = Math.max(0, finiteOrZero(margin));
  return {
    x: rect.x - safeMargin,
    y: rect.y - safeMargin,
    width: rect.width + safeMargin * 2,
    height: rect.height + safeMargin * 2,
  };
}

function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function distanceBetween(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function isValidCandidate(pos: Point, rules: CandidateRules): boolean {
  const candidate: Rect = { x: pos.x, y: pos.y, width: rules.buttonWidth, height: rules.buttonHeight };
  return (
    !rectsOverlap(candidate, rules.forbidden) &&
    distanceBetween(pos, rules.currentPos) >= rules.minMove
  );
}

function sampleRandomPosition(bounds: Bounds, rules: CandidateRules, rng: () => number): Point | null {
  const spanX = bounds.maxX - bounds.minX;
  const spanY = bounds.maxY - bounds.minY;

  for (let i = 0; i < MAX_RANDOM_SAMPLES; i += 1) {
    const candidate: Point = { x: bounds.minX + rng() * spanX, y: bounds.minY + rng() * spanY };
    if (isValidCandidate(candidate, rules)) {
      return candidate;
    }
  }
  return null;
}

/** Padded corners first, then edge midpoints — a fixed, deterministic order. */
function buildFallbackCandidates(bounds: Bounds): Point[] {
  const midX = (bounds.minX + bounds.maxX) / 2;
  const midY = (bounds.minY + bounds.maxY) / 2;
  return [
    { x: bounds.minX, y: bounds.minY },
    { x: bounds.maxX, y: bounds.minY },
    { x: bounds.minX, y: bounds.maxY },
    { x: bounds.maxX, y: bounds.maxY },
    { x: midX, y: bounds.minY },
    { x: midX, y: bounds.maxY },
    { x: bounds.minX, y: midY },
    { x: bounds.maxX, y: midY },
  ];
}

function pickFarthest(
  candidates: readonly Point[],
  origin: Point,
  toMeasured: (candidate: Point) => Point = (candidate) => candidate,
): Point {
  let best = candidates[0];
  let bestDistance = -1;
  for (const candidate of candidates) {
    const distance = distanceBetween(toMeasured(candidate), origin);
    if (distance > bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}

function pickFarthestValid(candidates: readonly Point[], rules: CandidateRules): Point | null {
  const valid = candidates.filter((candidate) => isValidCandidate(candidate, rules));
  return valid.length > 0 ? pickFarthest(valid, rules.currentPos) : null;
}

function pickFarthestFromAvoidCenter(
  candidates: readonly Point[],
  rules: CandidateRules,
  avoidRaw: Rect,
): Point {
  const avoidCenter: Point = { x: avoidRaw.x + avoidRaw.width / 2, y: avoidRaw.y + avoidRaw.height / 2 };
  return pickFarthest(candidates, avoidCenter, (candidate) => ({
    x: candidate.x + rules.buttonWidth / 2,
    y: candidate.y + rules.buttonHeight / 2,
  }));
}

/**
 * Deterministic fallback: progressively relaxes the jump distance, then the safety
 * margin, and finally just maximises distance from "Sim" in cramped arenas.
 */
function pickFallbackPosition(bounds: Bounds, rules: CandidateRules, avoidRaw: Rect): Point {
  const candidates = buildFallbackCandidates(bounds);
  const relaxations: CandidateRules[] = [
    rules,
    { ...rules, minMove: 0 },
    { ...rules, forbidden: avoidRaw },
    { ...rules, forbidden: avoidRaw, minMove: 0 },
  ];

  for (const relaxed of relaxations) {
    const picked = pickFarthestValid(candidates, relaxed);
    if (picked) {
      return picked;
    }
  }
  return pickFarthestFromAvoidCenter(candidates, rules, avoidRaw);
}

/**
 * Computes a collision-free, strictly bounded target top-left coordinate for the
 * runaway "Não" pill inside the invitation arena: inside the padded arena, clear of
 * "Sim" (plus `avoidMargin`), and at least `minMove` away when space permits.
 */
export function computeRunawayPosition(input: RunawayInput): { x: number; y: number } {
  const padding = Math.max(0, finiteOrZero(input.padding ?? DEFAULT_PADDING));
  const bounds = resolveBounds(input, padding);
  const rules: CandidateRules = {
    buttonWidth: finiteOrZero(input.buttonWidth),
    buttonHeight: finiteOrZero(input.buttonHeight),
    forbidden: expandRect(input.avoidRect, input.avoidMargin ?? DEFAULT_AVOID_MARGIN),
    currentPos: input.currentPos,
    minMove: Math.max(0, finiteOrZero(input.minMove ?? DEFAULT_MIN_MOVE)),
  };

  const sampled = sampleRandomPosition(bounds, rules, input.rng ?? Math.random);
  return sampled ?? pickFallbackPosition(bounds, rules, input.avoidRect);
}
