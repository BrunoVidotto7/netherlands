import { describe, expect, it } from 'vitest';
import { computeRunawayPosition, type Rect } from '../runawayPosition';

const BUTTON_WIDTH = 110;
const BUTTON_HEIGHT = 46;
const PADDING = 12;
const AVOID_MARGIN = 12;
const MIN_MOVE = 48;

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function expand(rect: Rect, margin: number): Rect {
  return {
    x: rect.x - margin,
    y: rect.y - margin,
    width: rect.width + margin * 2,
    height: rect.height + margin * 2,
  };
}

function buttonRectAt(pos: { x: number; y: number }): Rect {
  return { x: pos.x, y: pos.y, width: BUTTON_WIDTH, height: BUTTON_HEIGHT };
}

function expectInsidePaddedArena(
  pos: { x: number; y: number },
  arenaWidth: number,
  arenaHeight: number,
): void {
  expect(Number.isFinite(pos.x)).toBe(true);
  expect(Number.isFinite(pos.y)).toBe(true);
  expect(pos.x).toBeGreaterThanOrEqual(PADDING);
  expect(pos.y).toBeGreaterThanOrEqual(PADDING);
  expect(pos.x + BUTTON_WIDTH).toBeLessThanOrEqual(arenaWidth - PADDING);
  expect(pos.y + BUTTON_HEIGHT).toBeLessThanOrEqual(arenaHeight - PADDING);
}

/** Small deterministic LCG so the 200-iteration sweeps are reproducible. */
function seededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

describe('computeRunawayPosition', () => {
  it.each([
    { label: 'narrow 375px mobile arena', arenaWidth: 320, arenaHeight: 220, seed: 7 },
    { label: 'narrow 375px mobile arena (Math.random)', arenaWidth: 320, arenaHeight: 220, seed: null },
    { label: 'desktop pill arena', arenaWidth: 640, arenaHeight: 240, seed: 42 },
  ])(
    'keeps "Não" strictly inside padded bounds, never overlapping "Sim", jumping ≥48px across 200 dodges ($label)',
    ({ arenaWidth, arenaHeight, seed }) => {
      const avoidRect: Rect = {
        x: arenaWidth / 2 - 120,
        y: arenaHeight / 2 - BUTTON_HEIGHT / 2,
        width: BUTTON_WIDTH,
        height: BUTTON_HEIGHT,
      };
      const forbidden = expand(avoidRect, AVOID_MARGIN);
      const rng = seed === null ? undefined : seededRng(seed);
      let currentPos = { x: arenaWidth / 2 + 20, y: arenaHeight / 2 - BUTTON_HEIGHT / 2 };

      let outOfBounds = 0;
      let overlapCount = 0;
      let shortJumps = 0;

      for (let i = 0; i < 200; i += 1) {
        const next = computeRunawayPosition({
          arenaWidth,
          arenaHeight,
          buttonWidth: BUTTON_WIDTH,
          buttonHeight: BUTTON_HEIGHT,
          avoidRect,
          currentPos,
          padding: PADDING,
          avoidMargin: AVOID_MARGIN,
          minMove: MIN_MOVE,
          rng,
        });

        const escaped =
          !Number.isFinite(next.x) ||
          !Number.isFinite(next.y) ||
          next.x < PADDING ||
          next.y < PADDING ||
          next.x + BUTTON_WIDTH > arenaWidth - PADDING ||
          next.y + BUTTON_HEIGHT > arenaHeight - PADDING;
        if (escaped) outOfBounds += 1;
        if (overlaps(buttonRectAt(next), forbidden)) overlapCount += 1;
        if (Math.hypot(next.x - currentPos.x, next.y - currentPos.y) < MIN_MOVE) shortJumps += 1;

        currentPos = next;
      }

      expect(outOfBounds).toBe(0);
      expect(overlapCount).toBe(0);
      expect(shortJumps).toBe(0);
    },
  );

  it('falls back deterministically to the farthest valid corner when rng only samples onto "Sim"', () => {
    const arenaWidth = 320;
    const arenaHeight = 220;
    // "Sim" sits dead center; rng() === 0.5 always samples the exact center.
    const avoidRect: Rect = { x: 105, y: 87, width: BUTTON_WIDTH, height: BUTTON_HEIGHT };
    const input = {
      arenaWidth,
      arenaHeight,
      buttonWidth: BUTTON_WIDTH,
      buttonHeight: BUTTON_HEIGHT,
      avoidRect,
      currentPos: { x: PADDING, y: PADDING },
      padding: PADDING,
      avoidMargin: AVOID_MARGIN,
      minMove: MIN_MOVE,
      rng: () => 0.5,
    };

    const first = computeRunawayPosition(input);
    const second = computeRunawayPosition(input);

    // Bottom-right padded corner is the farthest valid candidate from top-left.
    expect(first).toEqual({ x: arenaWidth - PADDING - BUTTON_WIDTH, y: arenaHeight - PADDING - BUTTON_HEIGHT });
    expect(second).toEqual(first);
    expectInsidePaddedArena(first, arenaWidth, arenaHeight);
    expect(overlaps(buttonRectAt(first), expand(avoidRect, AVOID_MARGIN))).toBe(false);
  });

  it('fallback still honours bounds, "Sim" margin and the 48px jump from a mid-arena start', () => {
    const arenaWidth = 320;
    const arenaHeight = 220;
    const avoidRect: Rect = { x: 44, y: 87, width: BUTTON_WIDTH, height: BUTTON_HEIGHT };
    const currentPos = { x: 180, y: 87 };

    const next = computeRunawayPosition({
      arenaWidth,
      arenaHeight,
      buttonWidth: BUTTON_WIDTH,
      buttonHeight: BUTTON_HEIGHT,
      avoidRect,
      currentPos,
      padding: PADDING,
      avoidMargin: AVOID_MARGIN,
      minMove: MIN_MOVE,
      rng: () => 0.35,
    });

    expectInsidePaddedArena(next, arenaWidth, arenaHeight);
    expect(overlaps(buttonRectAt(next), expand(avoidRect, AVOID_MARGIN))).toBe(false);
    expect(Math.hypot(next.x - currentPos.x, next.y - currentPos.y)).toBeGreaterThanOrEqual(MIN_MOVE);
  });

  it('insets horizontally so the pill is never clipped by a fully rounded (stadium) arena', () => {
    const arenaWidth = 640;
    const arenaHeight = 240;
    const radius = arenaHeight / 2;
    const capRadius = BUTTON_HEIGHT / 2;
    const avoidRect: Rect = { x: 200, y: 97, width: BUTTON_WIDTH, height: BUTTON_HEIGHT };
    const rng = seededRng(11);
    let currentPos = { x: 334, y: 97 };

    // Distance from a pill cap center to the stadium's central spine must leave room for the cap.
    const capFits = (cx: number, cy: number): boolean => {
      const spineX = Math.min(Math.max(cx, radius), arenaWidth - radius);
      return Math.hypot(cx - spineX, cy - radius) <= radius - capRadius + 1e-6;
    };

    for (let i = 0; i < 200; i += 1) {
      const next = computeRunawayPosition({
        arenaWidth,
        arenaHeight,
        buttonWidth: BUTTON_WIDTH,
        buttonHeight: BUTTON_HEIGHT,
        avoidRect,
        currentPos,
        padding: PADDING,
        cornerRadius: 999,
        avoidMargin: AVOID_MARGIN,
        minMove: MIN_MOVE,
        rng,
      });

      expectInsidePaddedArena(next, arenaWidth, arenaHeight);
      expect(capFits(next.x + capRadius, next.y + capRadius)).toBe(true);
      expect(capFits(next.x + BUTTON_WIDTH - capRadius, next.y + capRadius)).toBe(true);
      expect(overlaps(buttonRectAt(next), expand(avoidRect, AVOID_MARGIN))).toBe(false);
      currentPos = next;
    }
  });

  it('does not shrink the narrow 48px-rounded mobile arena beyond the padding', () => {
    const next = computeRunawayPosition({
      arenaWidth: 320,
      arenaHeight: 220,
      buttonWidth: BUTTON_WIDTH,
      buttonHeight: BUTTON_HEIGHT,
      avoidRect: { x: 105, y: 87, width: BUTTON_WIDTH, height: BUTTON_HEIGHT },
      currentPos: { x: PADDING, y: PADDING },
      padding: PADDING,
      cornerRadius: 48,
      avoidMargin: AVOID_MARGIN,
      minMove: MIN_MOVE,
      rng: () => 0.5,
    });

    expect(next).toEqual({ x: 320 - PADDING - BUTTON_WIDTH, y: 220 - PADDING - BUTTON_HEIGHT });
  });

  it('applies default padding / margin / minMove when omitted', () => {
    const avoidRect: Rect = { x: 40, y: 87, width: BUTTON_WIDTH, height: BUTTON_HEIGHT };
    const currentPos = { x: 180, y: 87 };
    const next = computeRunawayPosition({
      arenaWidth: 320,
      arenaHeight: 220,
      buttonWidth: BUTTON_WIDTH,
      buttonHeight: BUTTON_HEIGHT,
      avoidRect,
      currentPos,
      rng: seededRng(3),
    });

    expectInsidePaddedArena(next, 320, 220);
    expect(overlaps(buttonRectAt(next), expand(avoidRect, AVOID_MARGIN))).toBe(false);
    expect(Math.hypot(next.x - currentPos.x, next.y - currentPos.y)).toBeGreaterThanOrEqual(MIN_MOVE);
  });

  it('handles constrained tiny or zero dimensions without NaN or escaping the arena', () => {
    const tiny = computeRunawayPosition({
      arenaWidth: 120,
      arenaHeight: 60,
      buttonWidth: BUTTON_WIDTH,
      buttonHeight: BUTTON_HEIGHT,
      avoidRect: { x: 4, y: 6, width: 50, height: 40 },
      currentPos: { x: 5, y: 7 },
      padding: PADDING,
      avoidMargin: AVOID_MARGIN,
      minMove: MIN_MOVE,
    });

    expect(Number.isFinite(tiny.x)).toBe(true);
    expect(Number.isFinite(tiny.y)).toBe(true);
    expect(tiny.x).toBeGreaterThanOrEqual(0);
    expect(tiny.y).toBeGreaterThanOrEqual(0);
    expect(tiny.x + BUTTON_WIDTH).toBeLessThanOrEqual(120);
    expect(tiny.y + BUTTON_HEIGHT).toBeLessThanOrEqual(60);

    const zero = computeRunawayPosition({
      arenaWidth: 0,
      arenaHeight: 0,
      buttonWidth: BUTTON_WIDTH,
      buttonHeight: BUTTON_HEIGHT,
      avoidRect: { x: 0, y: 0, width: 0, height: 0 },
      currentPos: { x: 0, y: 0 },
    });
    expect(zero).toEqual({ x: 0, y: 0 });
  });
});
