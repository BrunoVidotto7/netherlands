import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  CircularMedallion,
  MEDALLION_SIZE_CLASSES,
  type MedallionSize,
} from '../CircularMedallion';

afterEach(() => {
  cleanup();
});

const SIZES: readonly MedallionSize[] = ['sm', 'md', 'lg'];

function renderFrame(size: MedallionSize): HTMLElement {
  const { container } = render(
    <CircularMedallion src="/images/test.webp" alt="Medalhão de teste" size={size} />,
  );
  const frame = container.querySelector<HTMLElement>(`[data-medallion-size="${size}"]`);
  expect(frame).not.toBeNull();
  return frame as HTMLElement;
}

/** Large-desktop cap in rem, read from the `xl:w-[clamp(min,vw,cap)]` class. */
function desktopCapRem(size: MedallionSize): number {
  const match = /xl:w-\[clamp\([^,]+,[^,]+,([\d.]+)rem\)\]/.exec(MEDALLION_SIZE_CLASSES[size]);
  expect(match).not.toBeNull();
  return Number(match?.[1]);
}

/** Phone width in vw, read from the stacked `w-[min(Nvw,…)]` class. */
function phoneWidthVw(size: MedallionSize): number {
  const match = /(?:^|\s)w-\[min\(([\d.]+)vw,/.exec(MEDALLION_SIZE_CLASSES[size]);
  expect(match).not.toBeNull();
  return Number(match?.[1]);
}

function cssBlock(css: string, selector: string): string {
  const start = css.indexOf(selector);
  expect(start).toBeGreaterThanOrEqual(0);
  let depth = 0;
  for (let i = css.indexOf('{', start); i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    if (css[i] === '}') depth -= 1;
    if (depth === 0) return css.slice(start, i + 1);
  }
  throw new Error(`Unterminated block for ${selector}`);
}

describe('CircularMedallion featured sizing', () => {
  it('tags every frame with its size and applies that size’s classes', () => {
    for (const size of SIZES) {
      const frame = renderFrame(size);
      expect(frame.className).toContain(MEDALLION_SIZE_CLASSES[size]);
      cleanup();
    }
  });

  it('features lg as the hero: near full width on phones and the largest desktop cap', () => {
    expect(phoneWidthVw('lg')).toBeGreaterThanOrEqual(84);
    expect(phoneWidthVw('lg')).toBeLessThanOrEqual(88);
    expect(desktopCapRem('lg')).toBeGreaterThanOrEqual(34);
    expect(desktopCapRem('lg')).toBeGreaterThan(desktopCapRem('md'));
    expect(desktopCapRem('md')).toBeGreaterThan(desktopCapRem('sm'));
  });

  it('circles every medallion with an inner golden ring and an outer orbit', () => {
    renderFrame('lg');
    const inner = screen.getByTestId('medallion-orbit-inner');
    const outer = screen.getByTestId('medallion-orbit-outer');
    expect(inner).toHaveClass('medallion-orbit-ring');
    expect(outer).toHaveClass('medallion-orbit-ring-outer');
    expect(inner.style.borderRadius).toBe('50%');
    expect(outer.style.borderRadius).toBe('50%');
  });

  it('forwards layout-only classes to the figure without touching the circular frame', () => {
    const { container } = render(
      <CircularMedallion src="/images/test.webp" alt="Medalhão" size="md" className="xl:mt-28" />,
    );
    expect(container.querySelector('figure')).toHaveClass('xl:mt-28');
    expect(container.querySelector<HTMLElement>('.medallion-orb')?.style.borderRadius).toBe('50%');
  });
});

describe('medallion lantern pulse', () => {
  // Vitest runs from the project root (jsdom's import.meta.url is not a file: URL).
  const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');

  it('animates only compositor-friendly properties (transform + glow opacity), never filter', () => {
    const pulse = cssBlock(css, '@keyframes medallion-lantern {');
    expect(pulse).toContain('transform');
    expect(pulse).not.toContain('filter');

    const glow = cssBlock(css, '@keyframes medallion-lantern-glow');
    expect(glow).toContain('opacity');
    expect(glow).not.toContain('filter');

    const halo = cssBlock(css, '.medallion-motion-lantern::before {');
    expect(halo).toContain('medallion-lantern-glow');
    expect(halo).not.toContain('filter');
  });

  it('switches the halo off under prefers-reduced-motion', () => {
    const reduced = cssBlock(css, '@media (prefers-reduced-motion: reduce)');
    expect(reduced).toContain('.medallion-motion-lantern::before');
    expect(reduced).toMatch(/display:\s*none/);
  });
});
