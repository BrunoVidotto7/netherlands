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
  almondTintEase,
  registerExhibitionChoreography,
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

function callbacks() {
  return { onProgress: vi.fn(), onRoomActive: vi.fn(), onBackdropChange: vi.fn() };
}

describe('almondTintEase', () => {
  it('rises from 0 to a peak of 1 at the middle of Sala VI and falls back to 0', () => {
    expect(almondTintEase(0)).toBeCloseTo(0);
    expect(almondTintEase(0.25)).toBeCloseTo(Math.SQRT1_2);
    expect(almondTintEase(0.5)).toBeCloseTo(1);
    expect(almondTintEase(1)).toBeCloseTo(0);
    expect(almondTintEase(-1)).toBeCloseTo(0);
    expect(almondTintEase(2)).toBeCloseTo(0);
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

  it('scrubs one shared backdrop proxy whose segments meet at the same dim levels', () => {
    const main = buildMain();
    const cb = callbacks();

    registerExhibitionChoreography(main, cb);

    expect(mocks.fromTo).toHaveBeenCalledTimes(3);
    const [opening, almond, epilogue] = mocks.fromTo.mock.calls;
    expect(opening[0]).toBe(almond[0]);
    expect(almond[0]).toBe(epilogue[0]);

    expect(opening[2].scrollDim).toBe(BACKDROP_DIM.gallery);
    expect(epilogue[1].scrollDim).toBe(BACKDROP_DIM.gallery);
    expect(almond[2]).toMatchObject({ almondTint: ALMOND_TINT_PEAK, ease: almondTintEase });
    for (const [, , toVars] of mocks.fromTo.mock.calls) {
      expect(toVars).toMatchObject({ immediateRender: false, scrollTrigger: { scrub: true } });
    }

    const proxy = opening[0];
    proxy.scrollDim = 0.3;
    opening[2].onUpdate();
    expect(cb.onBackdropChange).toHaveBeenCalledWith({ scrollDim: 0.3, almondTint: 0 });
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
    expect(mocks.fromTo).toHaveBeenCalledTimes(3);
    expect(mocks.create).toHaveBeenCalledTimes(ROOMS.length + 1);
  });

  it('tolerates missing room sections', () => {
    const main = buildMain(['abertura']);

    expect(() => registerExhibitionChoreography(main, callbacks())).not.toThrow();
    expect(mocks.fromTo).toHaveBeenCalledTimes(1);
    expect(mocks.create).toHaveBeenCalledTimes(2);
  });
});
