import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Preloader } from '../Preloader';

interface MockImageInstance {
  onload: (() => void) | null;
  onerror: (() => void) | null;
  decode?: () => Promise<void>;
  src: string;
}

const OriginalImage = globalThis.Image;
const OriginalMatchMedia = window.matchMedia;

function installMockImage(mode: 'resolve' | 'stall' = 'resolve') {
  const instances: MockImageInstance[] = [];

  class MockImage implements MockImageInstance {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    private _src = '';

    constructor() {
      instances.push(this);
    }

    decode() {
      return Promise.resolve();
    }

    get src() {
      return this._src;
    }

    set src(value: string) {
      this._src = value;
      if (mode === 'resolve') {
        queueMicrotask(() => {
          this.onload?.();
        });
      }
    }
  }

  globalThis.Image = MockImage as unknown as typeof Image;
  return instances;
}

function mockReducedMotion(reduced: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

beforeEach(() => {
  vi.useFakeTimers();
  mockReducedMotion(false);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  globalThis.Image = OriginalImage;
  window.matchMedia = OriginalMatchMedia;
  vi.restoreAllMocks();
});

describe('Preloader', () => {
  it('renders status region, cycles Portuguese copy, updates spiral & counter to 100, and calls onReady once', async () => {
    installMockImage('stall');
    let resolveFlow!: () => void;
    const flowReadyPromise = new Promise<void>((resolve) => {
      resolveFlow = resolve;
    });
    const onReady = vi.fn();

    render(
      <Preloader
        imageUrls={['/images/starry-night.webp']}
        flowReadyPromise={flowReadyPromise}
        onReady={onReady}
      />,
    );

    const status = screen.getByRole('status');
    expect(status).toBeInTheDocument();
    expect(screen.getByText('PREPARANDO A TELA')).toBeInTheDocument();
    expect(screen.getByTestId('preloader-percent')).toHaveTextContent('00');

    // Verify SVG golden spiral stroke-dashoffset starts unrevealed
    const spiral = screen.getByTestId('preloader-spiral-arc');
    expect(Number(spiral.getAttribute('stroke-dashoffset'))).toBeGreaterThan(0);

    // Cycle copy while waiting
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });
    expect(screen.getByText('ALINHANDO AS PINCELADAS')).toBeInTheDocument();

    // Now install resolving behavior for remaining stall or trigger timeout? Wait: resolve flow & let timeout or resolve images.
    // Let's test natural resolution with a separate controlled image load:
    resolveFlow();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3600);
    });

    expect(screen.getByTestId('preloader-percent')).toHaveTextContent('100');
    expect(Number(spiral.getAttribute('stroke-dashoffset'))).toBe(0);

    // Fade-out completes and invokes onReady once
    await act(async () => {
      await vi.advanceTimersByTimeAsync(600);
    });
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it('reaches 100 and invokes onReady once immediately after assets resolve and fade-out completes', async () => {
    installMockImage('resolve');
    const onReady = vi.fn();

    render(
      <Preloader
        imageUrls={['/images/a.webp', '/images/b.webp']}
        flowReadyPromise={Promise.resolve()}
        onReady={onReady}
      />,
    );

    // Flush microtasks for image onload + decode + preloadAssets settlement
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByTestId('preloader-percent')).toHaveTextContent('100');
    expect(onReady).not.toHaveBeenCalled();

    // Advance fade-out transition
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it('cleans up timers and does not invoke onReady if unmounted before completion', async () => {
    installMockImage('stall');
    const onReady = vi.fn();

    const { unmount } = render(
      <Preloader
        imageUrls={['/images/stalled.webp']}
        onReady={onReady}
      />,
    );

    unmount();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(6000);
    });
    expect(onReady).not.toHaveBeenCalled();
  });

  it('respects prefers-reduced-motion by completing fade-out without delay', async () => {
    mockReducedMotion(true);
    installMockImage('resolve');
    const onReady = vi.fn();

    render(
      <Preloader
        imageUrls={['/images/a.webp']}
        flowReadyPromise={Promise.resolve()}
        onReady={onReady}
      />,
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
      await vi.advanceTimersByTimeAsync(16);
    });

    expect(screen.getByTestId('preloader-percent')).toHaveTextContent('100');
    expect(onReady).toHaveBeenCalledTimes(1);
  });
});
