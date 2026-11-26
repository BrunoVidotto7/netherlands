import { describe, expect, it } from 'vitest';
import {
  breakLines,
  charJitter,
  createRng,
  estimateMaxChars,
  linePauseMs,
  lineStyles,
  writingDurations,
} from '../handwriting';

describe('handwriting helpers', () => {
  it('produces deterministic sequences from createRng for identical seeds', () => {
    const rngA = createRng(42);
    const rngB = createRng(42);
    const rngC = createRng(99);

    const seqA = Array.from({ length: 8 }, () => rngA());
    const seqB = Array.from({ length: 8 }, () => rngB());
    const seqC = Array.from({ length: 8 }, () => rngC());

    expect(seqA).toEqual(seqB);
    expect(seqA).not.toEqual(seqC);
    for (const value of seqA) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('breaks text along word boundaries and respects maxLines', () => {
    const sample =
      'La vue des étoiles me fait toujours rêver tout simplement comme me font rêver les points noirs.';
    const lines = breakLines(sample, [16, 26], 3, createRng(7));

    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length).toBeLessThanOrEqual(3);
    for (const line of lines) {
      expect(line.trim().length).toBeGreaterThan(0);
      expect(sample).toContain(line);
    }
  });

  it('generates valid line styles, char jitter, pauses, and positive max char estimates', () => {
    const rng = createRng(123);
    const styles = lineStyles(4, rng);
    expect(styles).toHaveLength(4);
    for (const style of styles) {
      expect(style.indentPct).toBeGreaterThanOrEqual(0);
      expect(style.indentPct).toBeLessThanOrEqual(12);
      expect(style.opacity).toBeGreaterThanOrEqual(0.55);
      expect(style.opacity).toBeLessThanOrEqual(0.97);
      expect(style.rotationDeg).toBeGreaterThanOrEqual(-1.4);
      expect(style.rotationDeg).toBeLessThanOrEqual(1.4);
    }

    const jitter = charJitter(rng);
    expect(jitter.dy).toBeGreaterThanOrEqual(-0.9);
    expect(jitter.dy).toBeLessThanOrEqual(0.9);
    expect(jitter.rotationDeg).toBeGreaterThanOrEqual(-4);
    expect(jitter.rotationDeg).toBeLessThanOrEqual(4);

    const pause = linePauseMs(rng);
    expect(pause).toBeGreaterThanOrEqual(150);
    expect(pause).toBeLessThanOrEqual(450);

    expect(estimateMaxChars(280, 26)).toBeGreaterThan(10);
  });

  it('caps total writingDurations within 14000ms by default', () => {
    const longLines = [
      'La vue des étoiles me fait toujours rêver tout simplement',
      'comme me font rêver les points noirs qui sur la carte',
      'représentent villes et villages sous le ciel profond',
      'et les grandes branches blanches sur un ciel bleu.',
    ];

    const durations = writingDurations(longLines);
    const totalMs = durations.reduce((sum, ms) => sum + ms, 0);

    expect(durations).toHaveLength(longLines.length);
    expect(totalMs).toBeLessThanOrEqual(14000.01);
    expect(totalMs).toBeGreaterThan(0);
  });
});
