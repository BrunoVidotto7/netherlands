import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const {
  lenisInstances,
  MockLenis,
  tickerAdd,
  tickerRemove,
  tickerLagSmoothing,
  registerPlugin,
  scrollTriggerUpdate,
  prefersReducedMotionMock,
} = vi.hoisted(() => {
  const instances: Array<{
    on: ReturnType<typeof vi.fn>;
    raf: ReturnType<typeof vi.fn>;
    scrollTo: ReturnType<typeof vi.fn>;
    destroy: ReturnType<typeof vi.fn>;
  }> = [];

  const LenisCtor = vi.fn();

  return {
    lenisInstances: instances,
    MockLenis: LenisCtor,
    tickerAdd: vi.fn(),
    tickerRemove: vi.fn(),
    tickerLagSmoothing: vi.fn(),
    registerPlugin: vi.fn(),
    scrollTriggerUpdate: vi.fn(),
    prefersReducedMotionMock: vi.fn(() => false),
  };
});

vi.mock('lenis', () => ({
  default: MockLenis,
}));

vi.mock('gsap', () => ({
  default: {
    registerPlugin,
    ticker: {
      add: tickerAdd,
      remove: tickerRemove,
      lagSmoothing: tickerLagSmoothing,
    },
  },
}));

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    update: scrollTriggerUpdate,
  },
}));

vi.mock('../../lib/reducedMotion', () => ({
  prefersReducedMotion: prefersReducedMotionMock,
}));

import { useSmoothScroll } from '../useSmoothScroll';

describe('useSmoothScroll', () => {
  beforeEach(() => {
    lenisInstances.length = 0;
    MockLenis.mockReset().mockImplementation(() => {
      const instance = {
        on: vi.fn().mockReturnValue(vi.fn()),
        raf: vi.fn(),
        scrollTo: vi.fn(),
        destroy: vi.fn(),
      };
      lenisInstances.push(instance);
      return instance;
    });
    tickerAdd.mockClear();
    tickerRemove.mockClear();
    tickerLagSmoothing.mockClear();
    registerPlugin.mockClear();
    scrollTriggerUpdate.mockClear();
    prefersReducedMotionMock.mockReturnValue(false);
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes Lenis with GSAP ticker and cleans up on unmount when enabled', () => {
    const targetEl = document.createElement('section');
    targetEl.id = 'fachadas';
    document.body.appendChild(targetEl);

    const { result, unmount } = renderHook(() => useSmoothScroll(true));

    expect(registerPlugin).toHaveBeenCalledTimes(1);
    expect(MockLenis).toHaveBeenCalledTimes(1);
    expect(lenisInstances[0].on).toHaveBeenCalledWith('scroll', scrollTriggerUpdate);
    expect(tickerAdd).toHaveBeenCalledTimes(1);
    expect(tickerLagSmoothing).toHaveBeenCalledWith(0);

    const tickCallback = tickerAdd.mock.calls[0][0] as (time: number) => void;
    tickCallback(2.5);
    expect(lenisInstances[0].raf).toHaveBeenCalledWith(2500);

    result.current.scrollToSection('fachadas');
    expect(lenisInstances[0].scrollTo).toHaveBeenCalledWith(targetEl, expect.any(Object));

    result.current.scrollToTop();
    expect(lenisInstances[0].scrollTo).toHaveBeenCalledWith(0, expect.any(Object));

    unmount();
    expect(tickerRemove).toHaveBeenCalledWith(tickCallback);
    expect(lenisInstances[0].destroy).toHaveBeenCalledTimes(1);
    // GSAP's default lag smoothing (500ms threshold, 33ms adjusted lag) is restored.
    expect(tickerLagSmoothing).toHaveBeenLastCalledWith(500, 33);
  });

  it('falls back to native instant scroll when prefers-reduced-motion is true', () => {
    prefersReducedMotionMock.mockReturnValue(true);

    const targetEl = document.createElement('section');
    targetEl.id = 'pontes';
    targetEl.scrollIntoView = vi.fn();
    document.body.appendChild(targetEl);

    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    const { result } = renderHook(() => useSmoothScroll(true));

    expect(MockLenis).not.toHaveBeenCalled();
    expect(tickerAdd).not.toHaveBeenCalled();

    result.current.scrollToSection('pontes');
    expect(targetEl.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'auto',
      block: 'start',
    });

    result.current.scrollToTop();
    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 0,
      behavior: 'auto',
    });
  });

  it('does not initialize Lenis when disabled and falls back cleanly', () => {
    const targetEl = document.createElement('section');
    targetEl.id = 'abertura';
    targetEl.scrollIntoView = vi.fn();
    document.body.appendChild(targetEl);

    const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    const { result } = renderHook(() => useSmoothScroll(false));

    expect(MockLenis).not.toHaveBeenCalled();

    result.current.scrollToSection('abertura');
    expect(targetEl.scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'start',
    });

    result.current.scrollToTop();
    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 0,
      behavior: 'smooth',
    });
  });

  it('ignores missing section targets and supports data-room-slug fallback', () => {
    const slugEl = document.createElement('section');
    slugEl.dataset.roomSlug = 'fevereiro';
    document.body.appendChild(slugEl);

    const { result } = renderHook(() => useSmoothScroll(true));

    result.current.scrollToSection('nonexistent');
    expect(lenisInstances[0].scrollTo).not.toHaveBeenCalled();

    result.current.scrollToSection('fevereiro');
    expect(lenisInstances[0].scrollTo).toHaveBeenCalledWith(slugEl, expect.any(Object));
  });
});
