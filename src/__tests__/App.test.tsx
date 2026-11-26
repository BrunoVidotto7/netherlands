import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FOOD_CATALOG } from '../content/foods';
import { NIGHT_PHOTOS } from '../content/nightPhotos';
import { ALL_PRELOAD_IMAGES, EPILOGUE_ROOM, ROOM_IMAGES, ROOMS } from '../content/rooms';
import type { PreloadOptions } from '../lib/preloader';

type TriggerVars = Record<string, unknown> & { trigger?: unknown };
type ProgressHandler = (self: { progress: number }) => void;

const mocks = vi.hoisted(() => {
  const lenisScrollTo = vi.fn();
  const lenisCtor = vi.fn();
  const lenisDestroy = vi.fn();

  class MockLenis {
    on = vi.fn(() => vi.fn());
    raf = vi.fn();
    scrollTo = lenisScrollTo;
    destroy = lenisDestroy;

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
    fromTo: vi.fn(),
    lenisDestroy,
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
    // Like the real gsap.context, revert() kills every ScrollTrigger created inside it.
    context: (callback: () => void, scope?: unknown) => {
      mocks.contextSpy(scope);
      const firstIndex = mocks.scrollTriggers.length;
      callback();
      const created = mocks.scrollTriggers.slice(firstIndex);
      return {
        revert: () => {
          mocks.contextRevert();
          for (const vars of created) {
            mocks.scrollTriggers.splice(mocks.scrollTriggers.indexOf(vars), 1);
          }
        },
      };
    },
    from: mocks.from,
    to: mocks.to,
    set: mocks.set,
    fromTo: mocks.fromTo,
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

vi.mock('../components/rooms/SalaComidas', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../components/rooms/SalaComidas')>();
  return { SalaComidas: vi.fn(actual.SalaComidas) };
});

vi.mock('../components/rooms/SalaMadrugada', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../components/rooms/SalaMadrugada')>();
  return { SalaMadrugada: vi.fn(actual.SalaMadrugada) };
});

import { App } from '../App';
import { StarryBackdrop, type StarryBackdropProps } from '../components/StarryBackdrop';
import { SalaIICanalFacades } from '../components/rooms/SalaIICanalFacades';
import { SalaComidas } from '../components/rooms/SalaComidas';
import { SalaMadrugada } from '../components/rooms/SalaMadrugada';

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

function findBackdropTrigger(slug: string): ProgressHandler {
  const section = document.getElementById(slug);
  const vars = mocks.scrollTriggers.find(
    (candidate) =>
      candidate.trigger === section && !candidate.onEnter && typeof candidate.onUpdate === 'function',
  );
  if (!vars) {
    throw new Error(`No backdrop trigger registered for #${slug}`);
  }
  return vars.onUpdate as ProgressHandler;
}

function findProgressTrigger(): ProgressHandler {
  const main = screen.getByRole('main');
  const vars = mocks.scrollTriggers.find(
    (candidate) => candidate.trigger === main && typeof candidate.onUpdate === 'function',
  );
  return vars?.onUpdate as ProgressHandler;
}

function stubDocumentFonts(): () => Promise<void> {
  let resolveReady!: () => void;
  const ready = new Promise<void>((resolve) => {
    resolveReady = resolve;
  });
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready } });
  return async () => {
    resolveReady();
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
  };
}

function lastBackdropProps(): StarryBackdropProps {
  return vi.mocked(StarryBackdrop).mock.lastCall![0];
}

describe('App orchestration', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    mocks.scrollTriggers.length = 0;
    vi.mocked(StarryBackdrop).mockImplementation(actualStarryBackdrop);
    // jsdom has no WebGL/2D canvas: StarryBackdrop falls back to static imagery.
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    cleanup();
    delete (document as { fonts?: unknown }).fonts;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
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

  it('lifts inert and reveals chrome plus all nine rooms once preloading settles', async () => {
    const { container } = await renderReadyApp();

    expect(screen.queryByRole('status', { name: /Preparando a exposição/i })).not.toBeInTheDocument();
    expect(contentWrapper()).not.toHaveAttribute('inert');
    expect(contentWrapper()).not.toHaveAttribute('aria-hidden');

    expect(screen.getByTestId('starry-backdrop')).toBeInTheDocument();
    expect(screen.getByText('AMSTERDAM · VAN GOGH')).toBeInTheDocument();
    expect(screen.getByText(`SALA I / ${EPILOGUE_ROOM.roman}`)).toBeInTheDocument();

    const sections = Array.from(container.querySelectorAll('main > section'));
    expect(sections.map((section) => section.id)).toEqual(ROOMS.map((room) => room.slug));
    expect(sections[0].id).toBe('abertura');
    expect(sections.at(-1)?.id).toBe(EPILOGUE_ROOM.slug);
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

  it('mounts the nine approved rooms in order', async () => {
    const { container } = await renderReadyApp();
    const ids = Array.from(container.querySelectorAll('main > section'), (section) => section.id);
    expect(ids).toEqual(['abertura', 'fachadas', 'pontes', 'casa', 'comidas', 'noites', 'madrugada', 'fevereiro', 'epilogo']);
    expect(screen.getByText('SALA I / IX')).toBeInTheDocument();
  });

  it('keeps every room heading id unique and wired to its own section', async () => {
    const { container } = await renderReadyApp();
    expect(container.querySelectorAll('main > section')).toHaveLength(9);
    expect(document.getElementById('madrugada')).toHaveAttribute('aria-labelledby', 'sala-vii-heading');
    expect(document.getElementById('epilogo')).toHaveAttribute('aria-labelledby', 'sala-ix-heading');
    expect(document.querySelectorAll('#sala-vii-heading')).toHaveLength(1);
    expect(document.querySelectorAll('#sala-ix-heading')).toHaveLength(1);
    const sections = Array.from(container.querySelectorAll('main > section'));
    const headingIds = sections.map((section) => section.getAttribute('aria-labelledby'));
    expect(new Set(headingIds).size).toBe(ROOMS.length);
    sections.forEach((section, index) => {
      const heading = section.querySelector('h1, h2');
      expect(heading?.id).toBe(`sala-${ROOMS[index].roman.toLowerCase()}-heading`);
      expect(section).toHaveAttribute('aria-labelledby', heading?.id);
    });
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

  it('gates dot IX · Epílogo until Fevereiro (VIII), not Madrugada (VII), then stays unlocked', async () => {
    await renderReadyApp();
    const epilogueDot = screen.getByRole('button', { name: 'IX · Epílogo' });
    expect(epilogueDot).toBeDisabled();

    fireEvent.click(epilogueDot);
    expect(mocks.lenisScrollTo).not.toHaveBeenCalled();

    act(() => {
      (findRoomTrigger('noites')?.onEnter as () => void)();
    });
    expect(screen.getByText('SALA VI / IX')).toBeInTheDocument();
    expect(epilogueDot).toBeDisabled();

    act(() => {
      (findRoomTrigger('madrugada')?.onEnter as () => void)();
    });
    expect(screen.getByText('SALA VII / IX')).toBeInTheDocument();
    expect(epilogueDot).toBeDisabled();

    act(() => {
      (findRoomTrigger('fevereiro')?.onEnter as () => void)();
    });
    expect(screen.getByText('SALA VIII / IX')).toBeInTheDocument();
    expect(epilogueDot).toBeEnabled();

    act(() => {
      (findRoomTrigger('comidas')?.onEnterBack as () => void)();
    });
    expect(screen.getByText('SALA V / IX')).toBeInTheDocument();
    expect(epilogueDot).toBeEnabled();

    fireEvent.click(epilogueDot);
    expect(mocks.lenisScrollTo).toHaveBeenCalledWith(
      document.getElementById('epilogo'),
      expect.any(Object),
    );
  });

  it('feeds global scroll progress into the gallery hairline', async () => {
    await renderReadyApp();

    act(() => {
      findProgressTrigger()({ progress: 0.4213 });
    });

    expect(screen.getByRole('progressbar', { name: 'Progresso da travessia' })).toHaveAttribute(
      'aria-valuenow',
      '42',
    );
  });

  it('preloads every bundled image, new rooms included', async () => {
    stubMatchMedia(false);
    mocks.preloadAssets.mockImplementation(() => new Promise(() => {}));
    render(<App />);
    const { imageUrls } = mocks.preloadAssets.mock.lastCall![0] as PreloadOptions;
    const expected = [
      ROOM_IMAGES.nightCafe, ROOM_IMAGES.stillLifeApples, ROOM_IMAGES.amsterdamRedLightNight,
      ...FOOD_CATALOG.map((food) => ROOM_IMAGES[food.image]),
      ...NIGHT_PHOTOS.map((photo) => ROOM_IMAGES[photo.image]),
    ];
    expect(imageUrls).toEqual(expect.arrayContaining(expected));
  });

  it('does not re-render the rooms for per-frame progress and backdrop updates', async () => {
    await renderReadyApp();
    const roomRenders = () => [SalaIICanalFacades, SalaComidas, SalaMadrugada].map((room) => vi.mocked(room).mock.calls.length);
    const roomRendersBefore = roomRenders();
    expect(roomRendersBefore.every((count) => count > 0)).toBe(true);
    const onProgress = findProgressTrigger();
    const onOpening = findBackdropTrigger('abertura');

    for (const value of [0.1, 0.2, 0.3]) {
      act(() => {
        onProgress({ progress: value });
        onOpening({ progress: value });
      });
    }

    expect(lastBackdropProps().scrollDim).toBeCloseTo(0.16);
    expect(roomRenders()).toEqual(roomRendersBefore);
  });

  it('quantizes per-frame updates so sub-step scroll jitter does not re-render the backdrop', async () => {
    await renderReadyApp();
    const onProgress = findProgressTrigger();
    const onOpening = findBackdropTrigger('abertura');

    act(() => {
      onProgress({ progress: 0.5 });
      onOpening({ progress: 0.5 });
    });
    const backdropRenders = vi.mocked(StarryBackdrop).mock.calls.length;
    expect(lastBackdropProps().scrollDim).toBe(0.27);

    act(() => {
      onProgress({ progress: 0.5012 });
      onOpening({ progress: 0.5004 });
    });

    expect(vi.mocked(StarryBackdrop).mock.calls.length).toBe(backdropRenders);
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

  it('derives scrollDim 0 → 0.54 → 0.62 and both section tints purely from scroll position', async () => {
    await renderReadyApp();
    expect(lastBackdropProps()).toMatchObject({ scrollDim: 0, almondTint: 0, nightCafeTint: 0 });
    expect(mocks.fromTo).not.toHaveBeenCalled();

    const onOpening = findBackdropTrigger('abertura');
    const onNightCafe = findBackdropTrigger('madrugada');
    const onAlmond = findBackdropTrigger('fevereiro');
    const onEpilogue = findBackdropTrigger('epilogo');

    act(() => onOpening({ progress: 1 }));
    expect(lastBackdropProps()).toMatchObject({ scrollDim: 0.54, almondTint: 0, nightCafeTint: 0 });

    act(() => onNightCafe({ progress: 0.5 }));
    expect(lastBackdropProps()).toMatchObject({ scrollDim: 0.54, almondTint: 0, nightCafeTint: 0.8 });

    act(() => {
      onNightCafe({ progress: 1 });
      onAlmond({ progress: 0.5 });
    });
    expect(lastBackdropProps()).toMatchObject({ scrollDim: 0.54, almondTint: 0.85, nightCafeTint: 0 });

    act(() => {
      onAlmond({ progress: 1 });
      onEpilogue({ progress: 1 });
    });
    expect(lastBackdropProps()).toMatchObject({ scrollDim: 0.62, almondTint: 0, nightCafeTint: 0 });

    // Instant jump back to the top (replay, Home key, scrollbar drag): triggers
    // update in ascending start order, all at progress 0.
    act(() => {
      onOpening({ progress: 0 });
      onNightCafe({ progress: 0 });
      onAlmond({ progress: 0 });
      onEpilogue({ progress: 0 });
    });
    expect(lastBackdropProps()).toMatchObject({ scrollDim: 0, almondTint: 0, nightCafeTint: 0 });
  });

  it('quantizes the Night Café tint so sub-step scroll jitter does not re-render the backdrop', async () => {
    await renderReadyApp();
    const onNightCafe = findBackdropTrigger('madrugada');

    act(() => onNightCafe({ progress: 0.5 }));
    const backdropRenders = vi.mocked(StarryBackdrop).mock.calls.length;
    expect(lastBackdropProps().nightCafeTint).toBe(0.8);

    act(() => onNightCafe({ progress: 0.5004 }));

    expect(vi.mocked(StarryBackdrop).mock.calls.length).toBe(backdropRenders);
  });

  it('locks page scroll while the preloader is up and restores it once ready', async () => {
    stubMatchMedia(false);
    let finishPreload!: () => void;
    mocks.preloadAssets.mockImplementation(
      () =>
        new Promise((resolve) => {
          finishPreload = () => resolve({ loaded: 0, failed: 0, timedOut: false });
        }),
    );
    document.body.style.overflow = 'clip';

    render(<App />);
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(document.body.style.overflow).toBe('hidden');

    await act(async () => {
      finishPreload();
    });
    await flushPreloader();

    expect(contentWrapper()).not.toHaveAttribute('inert');
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('clip');
  });

  it('restores page scroll when unmounted before preloading settles', () => {
    stubMatchMedia(false);
    mocks.preloadAssets.mockImplementation(() => new Promise(() => {}));

    const { unmount } = render(<App />);
    expect(document.documentElement.style.overflow).toBe('hidden');

    unmount();
    expect(document.documentElement.style.overflow).toBe('');
    expect(document.body.style.overflow).toBe('');
  });

  it('refreshes ScrollTrigger once web fonts settle after the curtain lifts', async () => {
    const resolveFonts = stubDocumentFonts();
    await renderReadyApp();
    const refreshesAfterRegistration = mocks.refresh.mock.calls.length;

    await resolveFonts();

    expect(mocks.refresh).toHaveBeenCalledTimes(refreshesAfterRegistration + 1);
  });

  it('skips the fonts refresh when unmounted before fonts settle', async () => {
    const resolveFonts = stubDocumentFonts();
    const { unmount } = await renderReadyApp();
    const refreshesBeforeUnmount = mocks.refresh.mock.calls.length;

    unmount();
    await resolveFonts();

    expect(mocks.refresh).toHaveBeenCalledTimes(refreshesBeforeUnmount);
  });

  it('stays symmetric under StrictMode: one live context, no duplicate triggers, dot IX still gated', async () => {
    stubMatchMedia(false);
    resolvePreloadImmediately();
    const { unmount } = render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    await flushPreloader();

    expect(contentWrapper()).not.toHaveAttribute('inert');
    expect(document.documentElement.style.overflow).toBe('');
    expect(mocks.contextSpy.mock.calls.length - mocks.contextRevert.mock.calls.length).toBe(1);
    expect(mocks.lenisCtor.mock.calls.length - mocks.lenisDestroy.mock.calls.length).toBe(1);

    for (const room of ROOMS) {
      const section = document.getElementById(room.slug);
      const roomTriggers = mocks.scrollTriggers.filter(
        (vars) => vars.trigger === section && typeof vars.onEnter === 'function',
      );
      expect(roomTriggers).toHaveLength(1);
    }
    for (const slug of ['abertura', 'madrugada', 'fevereiro', 'epilogo']) {
      const section = document.getElementById(slug);
      expect(
        mocks.scrollTriggers.filter((vars) => vars.trigger === section && !vars.onEnter),
      ).toHaveLength(1);
    }

    const epilogueDot = screen.getByRole('button', { name: EPILOGUE_ROOM.navLabel });
    expect(epilogueDot).toBeDisabled();
    act(() => {
      (findRoomTrigger('fevereiro')?.onEnter as () => void)();
    });
    expect(epilogueDot).toBeEnabled();

    unmount();
    expect(mocks.contextSpy.mock.calls.length).toBe(mocks.contextRevert.mock.calls.length);
    expect(mocks.scrollTriggers).toHaveLength(0);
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
