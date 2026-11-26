import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  registerPlugin: vi.fn(),
  from: vi.fn(),
  fromTo: vi.fn(),
  to: vi.fn(),
  set: vi.fn(),
  create: vi.fn(),
  refresh: vi.fn(),
  reducedMotion: vi.fn(() => false),
}));

vi.mock('gsap', () => ({
  default: {
    registerPlugin: mocks.registerPlugin,
    from: mocks.from,
    fromTo: mocks.fromTo,
    to: mocks.to,
    set: mocks.set,
  },
}));

vi.mock('gsap/ScrollTrigger', () => ({
  ScrollTrigger: { create: mocks.create, refresh: mocks.refresh },
}));

vi.mock('../reducedMotion', () => ({ prefersReducedMotion: mocks.reducedMotion }));

import { ROOMS } from '../../content/rooms';
import {
  ALMOND_TINT_PEAK,
  BACKDROP_DIM,
  NIGHT_CAFE_TINT_PEAK,
  computeBackdropLevels,
  registerExhibitionChoreography,
  scheduleFontsRefresh,
  sectionTintEase,
} from '../exhibitionChoreography';

const SVG_NS = 'http://www.w3.org/2000/svg';

function buildMain(slugs: readonly string[] = ROOMS.map((room) => room.slug)): HTMLElement {
  const main = document.createElement('main');
  for (const slug of slugs) {
    const section = document.createElement('section');
    section.id = slug;
    const heading = document.createElement('h2');
    heading.className = 'js-reveal-heading';
    section.appendChild(heading);
    main.appendChild(section);
  }
  document.body.appendChild(main);
  return main;
}

function addSvg(main: HTMLElement, paths: Array<{ length?: number; dashed?: boolean }>): SVGPathElement[] {
  const svg = document.createElementNS(SVG_NS, 'svg');
  const created = paths.map(({ length, dashed }, index) => {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('id', `path-${index}`);
    path.setAttribute('class', 'js-draw-path');
    if (dashed) {
      path.setAttribute('stroke-dasharray', '4 4');
    }
    if (length !== undefined) {
      Object.defineProperty(path, 'getTotalLength', { value: () => length });
    }
    svg.appendChild(path);
    return path;
  });
  main.appendChild(svg);
  return created;
}

interface CapturedTrigger {
  trigger: unknown;
  onUpdate: (self: { progress: number }) => void;
  onRefresh?: unknown;
}

function backdropTriggers(main: HTMLElement): CapturedTrigger[] {
  return mocks.create.mock.calls
    .map(([vars]) => vars as CapturedTrigger & { onEnter?: unknown })
    .filter((vars) => vars.trigger !== main && !vars.onEnter && typeof vars.onUpdate === 'function');
}

function callbacks() {
  return { onProgress: vi.fn(), onRoomActive: vi.fn(), onBackdropChange: vi.fn() };
}

describe('sectionTintEase', () => {
  it('rises from 0 to a peak of 1 at the middle of its room and falls back to 0', () => {
    expect(sectionTintEase(0)).toBeCloseTo(0);
    expect(sectionTintEase(0.25)).toBeCloseTo(Math.SQRT1_2);
    expect(sectionTintEase(0.5)).toBeCloseTo(1);
    expect(sectionTintEase(1)).toBeCloseTo(0);
    expect(sectionTintEase(-1)).toBeCloseTo(0);
    expect(sectionTintEase(2)).toBeCloseTo(0);
  });
});

describe('computeBackdropLevels', () => {
  it('is 0 at the top of Sala I and reaches the gallery dim by the end of Sala I', () => {
    expect(computeBackdropLevels({ opening: 0, nightCafe: 0, almond: 0, epilogue: 0 })).toEqual({
      scrollDim: BACKDROP_DIM.opening,
      almondTint: 0,
      nightCafeTint: 0,
    });
    expect(computeBackdropLevels({ opening: 0.5, nightCafe: 0, almond: 0, epilogue: 0 }).scrollDim).toBeCloseTo(0.27);
    expect(computeBackdropLevels({ opening: 1, nightCafe: 0, almond: 0, epilogue: 0 }).scrollDim).toBe(
      BACKDROP_DIM.gallery,
    );
  });

  it('holds 0.54 through Fevereiro while the almond tint rises to its peak and falls back', () => {
    expect(computeBackdropLevels({ opening: 1, nightCafe: 0, almond: 0.5, epilogue: 0 })).toEqual({
      scrollDim: BACKDROP_DIM.gallery,
      almondTint: ALMOND_TINT_PEAK,
      nightCafeTint: 0,
    });
    expect(computeBackdropLevels({ opening: 1, nightCafe: 0, almond: 1, epilogue: 0 }).almondTint).toBeCloseTo(0);
  });

  it('deepens to 0.62 as the Epílogo reaches the top of the viewport', () => {
    expect(computeBackdropLevels({ opening: 1, nightCafe: 0, almond: 1, epilogue: 0.5 }).scrollDim).toBeCloseTo(0.58);
    expect(computeBackdropLevels({ opening: 1, nightCafe: 0, almond: 1, epilogue: 1 }).scrollDim).toBeCloseTo(
      BACKDROP_DIM.epilogue,
    );
  });

  it('warms to the Night Café peak mid-way through Madrugada and returns to normal after it', () => {
    expect(computeBackdropLevels({ opening: 1, nightCafe: 0.5, almond: 0, epilogue: 0 })).toEqual({
      scrollDim: BACKDROP_DIM.gallery,
      almondTint: 0,
      nightCafeTint: NIGHT_CAFE_TINT_PEAK,
    });
    expect(
      computeBackdropLevels({ opening: 1, nightCafe: 1, almond: 0, epilogue: 0 }).nightCafeTint,
    ).toBeCloseTo(0);
  });

  it('overlaps both tints at the Madrugada/Fevereiro boundary without changing the gallery dim', () => {
    const levels = computeBackdropLevels({ opening: 1, nightCafe: 0.75, almond: 0.25, epilogue: 0 });
    expect(levels.nightCafeTint).toBeGreaterThan(0);
    expect(levels.almondTint).toBeGreaterThan(0);
    expect(levels.scrollDim).toBe(BACKDROP_DIM.gallery);
  });

  it('clamps out-of-range and non-finite progress', () => {
    expect(
      computeBackdropLevels({ opening: 2, nightCafe: Number.NaN, almond: Number.NaN, epilogue: -1 }),
    ).toEqual({
      scrollDim: BACKDROP_DIM.gallery,
      almondTint: 0,
      nightCafeTint: 0,
    });
  });
});

describe('scheduleFontsRefresh', () => {
  afterEach(() => {
    delete (document as { fonts?: unknown }).fonts;
  });

  function stubFonts(): () => void {
    let resolveReady!: () => void;
    const ready = new Promise<void>((resolve) => {
      resolveReady = resolve;
    });
    Object.defineProperty(document, 'fonts', { configurable: true, value: { ready } });
    return resolveReady;
  }

  it('refreshes ScrollTrigger once web fonts are ready', async () => {
    mocks.refresh.mockClear();
    const resolveReady = stubFonts();

    scheduleFontsRefresh();
    expect(mocks.refresh).not.toHaveBeenCalled();

    resolveReady();
    await Promise.resolve();
    await Promise.resolve();
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  it('skips the refresh when cancelled first, and is a no-op without document.fonts', async () => {
    mocks.refresh.mockClear();
    const resolveReady = stubFonts();

    const cancel = scheduleFontsRefresh();
    cancel();
    resolveReady();
    await Promise.resolve();
    await Promise.resolve();
    expect(mocks.refresh).not.toHaveBeenCalled();

    delete (document as { fonts?: unknown }).fonts;
    expect(() => scheduleFontsRefresh()()).not.toThrow();
  });
});

describe('registerExhibitionChoreography', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.reducedMotion.mockReturnValue(false);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('tracks every room, global progress and refreshes ScrollTrigger once registered', () => {
    const main = buildMain();
    const cb = callbacks();

    registerExhibitionChoreography(main, cb);

    const roomTriggers = mocks.create.mock.calls
      .map(([vars]) => vars)
      .filter((vars) => typeof vars.onEnter === 'function');
    expect(roomTriggers).toHaveLength(ROOMS.length);

    roomTriggers[5].onEnter();
    roomTriggers[1].onEnterBack();
    expect(cb.onRoomActive.mock.calls).toEqual([[6], [2]]);

    const progressTrigger = mocks.create.mock.calls.find(([vars]) => vars.trigger === main)?.[0];
    progressTrigger.onUpdate({ progress: 0.3 });
    expect(cb.onProgress).toHaveBeenCalledWith(0.3);
    expect(mocks.refresh).toHaveBeenCalledTimes(1);
  });

  it('drives the backdrop from ScrollTrigger progress without any tween writing the dim', () => {
    const main = buildMain();
    const cb = callbacks();

    registerExhibitionChoreography(main, cb);

    expect(mocks.fromTo).not.toHaveBeenCalled();
    const triggers = backdropTriggers(main);
    expect(triggers.map((vars) => (vars.trigger as HTMLElement).id)).toEqual([
      'abertura',
      'madrugada',
      'fevereiro',
      'epilogo',
    ]);
    for (const vars of triggers) {
      expect(vars.onRefresh).toBe(vars.onUpdate);
    }

    triggers[0].onUpdate({ progress: 0.5 });
    expect(cb.onBackdropChange).toHaveBeenLastCalledWith({
      scrollDim: 0.27,
      almondTint: 0,
      nightCafeTint: 0,
    });
  });

  it('settles at scrollDim 0 after an instant jump to the top, whatever order triggers update in', () => {
    const main = buildMain();
    const cb = callbacks();
    registerExhibitionChoreography(main, cb);
    const triggers = backdropTriggers(main);
    const top = { scrollDim: 0, almondTint: 0, nightCafeTint: 0 };

    // Parked at the bottom of Sala IX: every segment is complete.
    for (const vars of triggers) {
      vars.onUpdate({ progress: 1 });
    }
    expect(cb.onBackdropChange).toHaveBeenLastCalledWith({
      scrollDim: expect.closeTo(0.62),
      almondTint: expect.closeTo(0),
      nightCafeTint: expect.closeTo(0),
    });

    // Jump to the top from mid-scroll: every trigger reports 0, in ascending, reverse and shuffled order.
    const orders = [
      [0, 1, 2, 3],
      [3, 2, 1, 0],
      [2, 0, 3, 1],
    ];
    for (const order of orders) {
      for (const vars of triggers) {
        vars.onUpdate({ progress: 0.5 });
      }
      for (const index of order) {
        triggers[index].onUpdate({ progress: 0 });
      }
      expect(cb.onBackdropChange).toHaveBeenLastCalledWith(top);
    }
  });

  it('reveals headings and traces only solid, measurable SVG paths', () => {
    const main = buildMain();
    const [solid, dashed, unmeasurable] = addSvg(main, [
      { length: 120 },
      { length: 80, dashed: true },
      {},
    ]);

    registerExhibitionChoreography(main, callbacks());

    expect(mocks.from).toHaveBeenCalledTimes(ROOMS.length);
    expect(mocks.set).toHaveBeenCalledWith(solid, { strokeDasharray: 120, strokeDashoffset: 120 });
    expect(mocks.set).not.toHaveBeenCalledWith(dashed, expect.anything());
    expect(mocks.set).not.toHaveBeenCalledWith(unmeasurable, expect.anything());
    expect(mocks.to).toHaveBeenCalledTimes(1);
    expect(mocks.to.mock.calls[0][0]).toEqual([solid]);
  });

  it('skips decorative reveals under reduced motion but keeps tracking and the scrub', () => {
    mocks.reducedMotion.mockReturnValue(true);
    const main = buildMain();
    addSvg(main, [{ length: 120 }]);

    registerExhibitionChoreography(main, callbacks());

    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.set).not.toHaveBeenCalled();
    expect(mocks.to).not.toHaveBeenCalled();
    expect(backdropTriggers(main)).toHaveLength(4);
    expect(mocks.create).toHaveBeenCalledTimes(ROOMS.length + 1 + 4);
  });

  it('tolerates missing room sections', () => {
    const main = buildMain(['abertura']);

    expect(() => registerExhibitionChoreography(main, callbacks())).not.toThrow();
    expect(backdropTriggers(main)).toHaveLength(1);
    expect(mocks.create).toHaveBeenCalledTimes(3);
  });
});
