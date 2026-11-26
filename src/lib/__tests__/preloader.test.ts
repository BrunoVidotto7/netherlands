import { afterEach, describe, expect, it, vi } from 'vitest';
import { preloadAssets } from '../preloader';

afterEach(() => {
  vi.useRealTimers();
});

describe('preloadAssets', () => {
  it('settles via 5000ms safety timeout when an image stalls', async () => {
    vi.useFakeTimers();
    const promise = preloadAssets({
      imageUrls: ['/images/starry-night.webp', '/images/stalled.webp'],
      fontsReady: Promise.resolve(),
      extraTask: Promise.resolve(),
      timeoutMs: 5000,
      loadImage: (url) => (url.includes('stalled') ? new Promise(() => {}) : Promise.resolve()),
    });
    await vi.advanceTimersByTimeAsync(5000);
    const result = await promise;
    expect(result.timedOut).toBe(true);
    expect(result.loaded).toBe(1);
  });

  it('tolerates rejected images and rejected extraTask without blocking', async () => {
    const progress: number[] = [];
    const result = await preloadAssets({
      imageUrls: ['/images/ok.webp', '/images/fail.webp'],
      fontsReady: Promise.reject(new Error('fonts')),
      extraTask: Promise.reject(new Error('flow')),
      loadImage: (url) => (url.includes('fail') ? Promise.reject(new Error('404')) : Promise.resolve()),
      onProgress: (pct) => progress.push(pct),
    });
    expect(result).toEqual({ loaded: 1, failed: 1, timedOut: false });
    expect(progress[progress.length - 1]).toBe(100);
  });

  it('clears the safety timeout timer when assets finish early', async () => {
    vi.useFakeTimers();
    const result = await preloadAssets({
      imageUrls: ['/images/a.webp'],
      fontsReady: Promise.resolve(),
      extraTask: Promise.resolve(),
      loadImage: () => Promise.resolve(),
    });
    expect(result).toEqual({ loaded: 1, failed: 0, timedOut: false });
    expect(vi.getTimerCount()).toBe(0);
  });

  it('handles empty imageUrls and reaches 100 progress', async () => {
    const progress: number[] = [];
    const result = await preloadAssets({
      imageUrls: [],
      fontsReady: Promise.resolve(),
      onProgress: (pct) => progress.push(pct),
    });
    expect(result).toEqual({ loaded: 0, failed: 0, timedOut: false });
    expect(progress).toContain(100);
    expect(progress[progress.length - 1]).toBe(100);
  });

  it('does not emit progress updates after timing out', async () => {
    vi.useFakeTimers();
    let resolveLate!: () => void;
    const progress: number[] = [];

    const promise = preloadAssets({
      imageUrls: ['/images/late.webp'],
      fontsReady: Promise.resolve(),
      timeoutMs: 5000,
      loadImage: () =>
        new Promise<void>((resolve) => {
          resolveLate = resolve;
        }),
      onProgress: (pct) => progress.push(pct),
    });

    await vi.advanceTimersByTimeAsync(5000);
    const result = await promise;
    expect(result.timedOut).toBe(true);

    const countAtTimeout = progress.length;
    resolveLate();
    await Promise.resolve();
    expect(progress.length).toBe(countAtTimeout);
  });
});
