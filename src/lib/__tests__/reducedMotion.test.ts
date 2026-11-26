import { afterEach, describe, expect, it, vi } from 'vitest';
import { prefersReducedMotion } from '../reducedMotion';

const OriginalMatchMedia = window.matchMedia;

afterEach(() => {
  window.matchMedia = OriginalMatchMedia;
  vi.restoreAllMocks();
});

describe('prefersReducedMotion', () => {
  it('returns true when prefers-reduced-motion: reduce matches', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    expect(prefersReducedMotion()).toBe(true);
  });

  it('returns false when prefers-reduced-motion: reduce does not match', () => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    expect(prefersReducedMotion()).toBe(false);
  });

  it('returns false when window.matchMedia is unavailable', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: undefined,
    });

    expect(prefersReducedMotion()).toBe(false);
  });
});
