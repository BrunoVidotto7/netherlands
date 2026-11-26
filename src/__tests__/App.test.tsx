import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ALL_PRELOAD_IMAGES, ROOMS } from '../content/rooms';
import type { PreloadOptions } from '../lib/preloader';

type TriggerVars = Record<string, unknown> & { trigger?: unknown };
type TweenVars = Record<string, unknown> & { scrollTrigger?: TriggerVars; onUpdate?: () => void };

const mocks = vi.hoisted(() => {
  const lenisScrollTo = vi.fn();
  const lenisCtor = vi.fn();

  class MockLenis {
    on = vi.fn(() => vi.fn());
    raf = vi.fn();
    scrollTo = lenisScrollTo;
    destroy = vi.fn();

    constructor(options: unknown) {
      lenisCtor(options);
    }
  }

  return {
    MockLenis,
    lenisCtor,
    lenisScrollTo,
    preloadAssets: vi.fn(),
    scrollTriggers: [] as Array<Record<string, unknown>>,
    fromToCalls: [] as Array<[unknown, Record<string, unknown>, Record<string, unknown>]>,
    contextSpy: vi.fn(),
    contextRevert: vi.fn(),
    registerPlugin: vi.fn(),
    from: vi.fn(),
    to: vi.fn(),
    set: vi.fn(),
    refresh: vi.fn(),
  };
});

vi.mock('lenis', () => ({ default: mocks.MockLenis }));

vi.mock('gsap', () => ({
  default: {
    registerPlugin: mocks.registerPlugin,
    context: (callback: () => void, scope?: unknown) => {
      mocks.contextSpy(scope);
      callback();
      return { revert: mocks.contextRevert };
    },
    from: mocks.from,
    to: mocks.to,
    set: mocks.set,
    fromTo: (target: unknown, fromVars: Record<string, unknown>, toVars: Record<string, unknown>) => {
      mocks.fromToCalls.push([target, fromVars, toVars]);
      return { kill: vi.fn() };
    },
    ticker: { add: vi.fn(), remove: vi.fn(), lagSmoothing: vi.fn() },
  },
}));

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: {
    create: (vars: Record<string, unknown>) => {
      mocks.scrollTriggers.push(vars);
      return { kill: vi.fn(), vars };
    },
    update: vi.fn(),
    refresh: mocks.refresh,
  },
}));

vi.mock('../lib/preloader', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/preloader')>();
  return { ...actual, preloadAssets: mocks.preloadAssets };
});

vi.mock('../components/StarryBackdrop', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../components/StarryBackdrop')>();
  return { ...actual, StarryBackdrop: vi.fn(actual.StarryBackdrop) };
});

vi.mock('../components/rooms/SalaIICanalFacades', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../components/rooms/SalaIICanalFacades')>();
  return { SalaIICanalFacades: vi.fn(actual.SalaIICanalFacades) };
});

import { App } from '../App';
import { StarryBackdrop, type StarryBackdropProps } from '../components/StarryBackdrop';
import { SalaIICanalFacades } from '../components/rooms/SalaIICanalFacades';

const { StarryBackdrop: actualStarryBackdrop } = await vi.importActual<
  typeof import('../components/StarryBackdrop')
>('../components/StarryBackdrop');
const { preloadAssets: actualPreloadAssets } = await vi.importActual<
  typeof import('../lib/preloader')
>('../lib/preloader');

function stubMatchMedia(reducedMotion: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

function resolvePreloadImmediately() {
  mocks.preloadAssets.mockImplementation(async () => ({
    loaded: ALL_PRELOAD_IMAGES.length,
    failed: 0,
    timedOut: false,
  }));
}

async function flushPreloader(ms = 600) {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

async function renderReadyApp(options: { reducedMotion?: boolean } = {}) {
  stubMatchMedia(options.reducedMotion ?? false);
  resolvePreloadImmediately();
  const view = render(<App />);
  await flushPreloader();
  return view;
}

function contentWrapper(): HTMLElement {
  return document.getElementById('abertura')!.closest('[data-exhibition-content]') as HTMLElement;
}

function findRoomTrigger(slug: string): TriggerVars | undefined {
  const section = document.getElementById(slug);
  return mocks.scrollTriggers.find(
    (vars) => vars.trigger === section && typeof vars.onEnter === 'function',
  ) as TriggerVars | undefined;
}

function findBackdropTween(slug: string): [Record<string, number>, Record<string, unknown>, TweenVars] {
  const section = document.getElementById(slug);
  const call = mocks.fromToCalls.find(
    ([, , toVars]) => (toVars as TweenVars).scrollTrigger?.trigger === section,
  );
  if (!call) {
    throw new Error(`No backdrop scrub registered for #${slug}`);
  }
  return call as [Record<string, number>, Record<string, unknown>, TweenVars];
}

function lastBackdropProps(): StarryBackdropProps {
  return vi.mocked(StarryBackdrop).mock.lastCall![0];
}

describe('App orchestration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    mocks.scrollTriggers.length = 0;
    mocks.fromToCalls.length = 0;
    vi.mocked(StarryBackdrop).mockImplementation(actualStarryBackdrop);
    // jsdom has no WebGL/2D canvas: StarryBackdrop falls back to static imagery.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('keeps the exhibition inert behind the preloader while the backdrop mounts at the root', () => {
    stubMatchMedia(false);
    mocks.preloadAssets.mockImplementation(() => new Promise(() => {}));

    render(<App />);

    expect(
      screen.getByRole('status', { name: /Preparando a exposição Sterrennacht Amsterdam/i }),
    ).toBeInTheDocument();

    const wrapper = contentWrapper();
    expect(wrapper).toHaveAttribute('inert');
    expect(wrapper).toHaveAttribute('aria-hidden', 'true');

    const backdrop = screen.getByTestId('starry-backdrop');
    expect(backdrop.closest('[inert]')).toBeNull();
    expect(wrapper.contains(backdrop)).toBe(false);
  });

  it('hands the preloader a flow-ready promise resolved by the StarryBackdrop onFlowReady signal', async () => {
    stubMatchMedia(false);
    mocks.preloadAssets.mockImplementation(() => new Promise(() => {}));

    render(<App />);

    const options = mocks.preloadAssets.mock.lastCall![0] as PreloadOptions;
    expect(options.imageUrls).toEqual(ALL_PRELOAD_IMAGES);
    expect(options.extraTask).toBeInstanceOf(Promise);
    await expect(options.extraTask).resolves.toBeUndefined();
  });

  it('lifts inert and reveals chrome plus all seven rooms once preloading settles', async () => {
    const { container } = await renderReadyApp();

    expect(screen.queryByRole('status', { name: /Preparando a exposição/i })).not.toBeInTheDocument();
    expect(contentWrapper()).not.toHaveAttribute('inert');
    expect(contentWrapper()).not.toHaveAttribute('aria-hidden');

    expect(screen.getByTestId('starry-backdrop')).toBeInTheDocument();
    expect(screen.getByText('AMSTERDAM · VAN GOGH')).toBeInTheDocument();
    expect(screen.getByText('SALA I / VII')).toBeInTheDocument();

    const sections = Array.from(container.querySelectorAll('main > section'));
    expect(sections.map((section) => section.id)).toEqual(ROOMS.map((room) => room.slug));
    expect(sections[0].id).toBe('abertura');
    expect(sections[6].id).toBe('epilogo');
    expect(mocks.lenisCtor).toHaveBeenCalledTimes(1);
  });

  it('never deadlocks: the 5s safety cap lifts the curtain when flow prep never reports ready', async () => {
    stubMatchMedia(false);
    vi.mocked(StarryBackdrop).mockImplementation((props) =>
      actualStarryBackdrop({ ...props, onFlowReady: undefined }),
    );
    mocks.preloadAssets.mockImplementation((options: PreloadOptions) =>
      actualPreloadAssets({
        ...options,
        fontsReady: Promise.resolve(),
        loadImage: () => Promise.resolve(),
      }),
    );

    render(<App />);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(4900);
    });
    expect(contentWrapper()).toHaveAttribute('inert');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });
    expect(contentWrapper()).not.toHaveAttribute('inert');
    expect(mocks.preloadAssets).toHaveBeenCalled();
  });

  it('toggles the living sky with Pausar céu', async () => {
    await renderReadyApp();
    const backdrop = screen.getByTestId('starry-backdrop');
    expect(backdrop).toHaveAttribute('data-paused', 'false');

    fireEvent.click(screen.getByRole('button', { name: 'Pausar céu' }));
    expect(backdrop).toHaveAttribute('data-paused', 'true');
    expect(screen.getByRole('button', { name: 'Animar céu' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Animar céu' }));
    expect(backdrop).toHaveAttribute('data-paused', 'false');
  });

  it('starts the sky paused when the visitor prefers reduced motion', async () => {
    await renderReadyApp({ reducedMotion: true });

    expect(screen.getByTestId('starry-backdrop')).toHaveAttribute('data-paused', 'true');
    expect(screen.getByRole('button', { name: 'Animar céu' })).toBeInTheDocument();
  });

  it('toggles the flow lines overlay from Sala I', async () => {
    await renderReadyApp();
    const backdrop = screen.getByTestId('starry-backdrop');
    expect(backdrop).toHaveAttribute('data-flow-lines', 'false');

    fireEvent.click(screen.getByRole('button', { name: 'Ver Linhas de Fluxo' }));
    expect(backdrop).toHaveAttribute('data-flow-lines', 'true');
  });

  it('keeps dot VII · Epílogo disabled until scroll reaches Sala VI, then stays unlocked', async () => {
    await renderReadyApp();
    const epilogueDot = screen.getByRole('button', { name: 'VII · Epílogo' });
    expect(epilogueDot).toBeDisabled();

    fireEvent.click(epilogueDot);
    expect(mocks.lenisScrollTo).not.toHaveBeenCalled();

    act(() => {
      (findRoomTrigger('noites')?.onEnter as () => void)();
    });
    expect(screen.getByText('SALA V / VII')).toBeInTheDocument();
    expect(epilogueDot).toBeDisabled();

    act(() => {
      (findRoomTrigger('fevereiro')?.onEnter as () => void)();
    });
    expect(screen.getByText('SALA VI / VII')).toBeInTheDocument();
    expect(epilogueDot).toBeEnabled();

    act(() => {
      (findRoomTrigger('fachadas')?.onEnterBack as () => void)();
    });
    expect(screen.getByText('SALA II / VII')).toBeInTheDocument();
    expect(epilogueDot).toBeEnabled();

    fireEvent.click(epilogueDot);
    expect(mocks.lenisScrollTo).toHaveBeenCalledWith(
      document.getElementById('epilogo'),
      expect.any(Object),
    );
  });

  it('feeds global scroll progress into the gallery hairline', async () => {
    await renderReadyApp();
    const main = screen.getByRole('main');
    const progressTrigger = mocks.scrollTriggers.find(
      (vars) => vars.trigger === main && typeof vars.onUpdate === 'function',
    );

    act(() => {
      (progressTrigger?.onUpdate as (self: { progress: number }) => void)({ progress: 0.42 });
    });

    expect(screen.getByRole('progressbar', { name: 'Progresso da travessia' })).toHaveAttribute(
      'aria-valuenow',
      '42',
    );
  });

  it('does not re-render the rooms for per-frame progress and backdrop updates', async () => {
    await renderReadyApp();
    const roomRendersBefore = vi.mocked(SalaIICanalFacades).mock.calls.length;
    const main = screen.getByRole('main');
    const progressTrigger = mocks.scrollTriggers.find(
      (vars) => vars.trigger === main && typeof vars.onUpdate === 'function',
    );
    const [proxy, , openTo] = findBackdropTween('abertura');

    for (const value of [0.1, 0.2, 0.3]) {
      act(() => {
        (progressTrigger?.onUpdate as (self: { progress: number }) => void)({ progress: value });
        proxy.scrollDim = value;
        openTo.onUpdate?.();
      });
    }

    expect(lastBackdropProps().scrollDim).toBe(0.3);
    expect(vi.mocked(SalaIICanalFacades).mock.calls.length).toBe(roomRendersBefore);
  });

  it('wires Entrar, the February shortcut and replay to smooth scrolling without reloading', async () => {
    await renderReadyApp();

    fireEvent.click(screen.getByRole('button', { name: /Entrar na Exposição/i }));
    expect(mocks.lenisScrollTo).toHaveBeenLastCalledWith(
      document.getElementById('fachadas'),
      expect.any(Object),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Abrir a Carta de Fevereiro' }));
    fireEvent.click(screen.getByRole('button', { name: /Seguir para o Epílogo/i }));
    expect(mocks.lenisScrollTo).toHaveBeenLastCalledWith(
      document.getElementById('epilogo'),
      expect.any(Object),
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sim' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rever a Exposição' }));
    expect(mocks.lenisScrollTo).toHaveBeenLastCalledWith(0, expect.any(Object));
  });

  it('scrubs scrollDim 0 → 0.54 → 0.62 and almondTint 0 → 0.85 → 0 across the rooms', async () => {
    await renderReadyApp();
    expect(lastBackdropProps()).toMatchObject({ scrollDim: 0, almondTint: 0 });

    const [openProxy, openFrom, openTo] = findBackdropTween('abertura');
    expect(openFrom).toEqual({ scrollDim: 0 });
    expect(openTo).toMatchObject({ scrollDim: 0.54 });
    expect(openTo.scrollTrigger).toMatchObject({ scrub: true });

    const [, tintFrom, tintTo] = findBackdropTween('fevereiro');
    expect(tintFrom).toEqual({ almondTint: 0 });
    expect(tintTo).toMatchObject({ almondTint: 0.85 });
    const tintEase = tintTo.ease as (t: number) => number;
    expect(tintEase(0)).toBeCloseTo(0);
    expect(tintEase(0.5)).toBeCloseTo(1);
    expect(tintEase(1)).toBeCloseTo(0);

    const [, epilogueFrom, epilogueTo] = findBackdropTween('epilogo');
    expect(epilogueFrom).toEqual({ scrollDim: 0.54 });
    expect(epilogueTo).toMatchObject({ scrollDim: 0.62 });

    act(() => {
      openProxy.scrollDim = 0.54;
      openProxy.almondTint = 0.85;
      tintTo.onUpdate?.();
    });
    expect(lastBackdropProps()).toMatchObject({ scrollDim: 0.54, almondTint: 0.85 });

    act(() => {
      openProxy.scrollDim = 0.62;
      openProxy.almondTint = 0;
      epilogueTo.onUpdate?.();
    });
    expect(lastBackdropProps()).toMatchObject({ scrollDim: 0.62, almondTint: 0 });
  });

  it('registers reveals inside a gsap.context scoped to the root and reverts it on unmount', async () => {
    const { container, unmount } = await renderReadyApp();

    expect(mocks.contextSpy).toHaveBeenCalledTimes(1);
    expect(mocks.contextSpy).toHaveBeenCalledWith(container.firstElementChild);
    expect(mocks.from).toHaveBeenCalled();
    expect(mocks.refresh).toHaveBeenCalled();

    unmount();
    expect(mocks.contextRevert).toHaveBeenCalledTimes(1);
  });

  it('skips decorative reveals under reduced motion but keeps room tracking', async () => {
    await renderReadyApp({ reducedMotion: true });

    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.to).not.toHaveBeenCalled();
    expect(findRoomTrigger('fevereiro')).toBeDefined();
  });
});
