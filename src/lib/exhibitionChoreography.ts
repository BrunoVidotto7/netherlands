import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ROOMS, type RoomId, type RoomSlug } from '../content/rooms';
import { prefersReducedMotion } from './reducedMotion';

export interface BackdropLevels {
  scrollDim: number;
  almondTint: number;
  nightCafeTint: number;
}

export interface ExhibitionChoreographyCallbacks {
  onProgress: (progress: number) => void;
  onRoomActive: (room: RoomId) => void;
  onBackdropChange: (levels: BackdropLevels) => void;
}

/** Night veil over the sky: bright in Sala I, dimmed through the gallery, deepest at the Epílogo. */
export const BACKDROP_DIM = {
  opening: 0,
  gallery: 0.54,
  epilogue: 0.62,
} as const;

/** Peak turquoise almond tint, reached mid-way through Fevereiro. */
export const ALMOND_TINT_PEAK = 0.85;

/** Peak Night Café red/green tint, reached mid-way through Madrugada. */
export const NIGHT_CAFE_TINT_PEAK = 0.8;

export const INITIAL_BACKDROP_LEVELS: BackdropLevels = {
  scrollDim: BACKDROP_DIM.opening,
  almondTint: 0,
  nightCafeTint: 0,
};

function clampUnit(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

/** Rises 0 → 1 → 0 across a room, so its tint fades in and back out. */
export function sectionTintEase(progress: number): number {
  return Math.sin(Math.PI * clampUnit(progress));
}

/** ScrollTrigger progress (0–1) of each backdrop segment. */
export interface BackdropProgress {
  /** Sala I: its top at the viewport top → its bottom leaving the top. */
  opening: number;
  /** Madrugada: entering from the bottom → leaving at the top. */
  nightCafe: number;
  /** Fevereiro: entering from the bottom → leaving at the top. */
  almond: number;
  /** Epílogo: entering from the bottom → its top reaching the viewport top. */
  epilogue: number;
}

/**
 * Pure mapping from scroll position to the Starry Night veil, so the result never
 * depends on the order in which ScrollTrigger reports segment updates.
 */
export function computeBackdropLevels(progress: BackdropProgress): BackdropLevels {
  const opening = clampUnit(progress.opening);
  const epilogue = clampUnit(progress.epilogue);
  return {
    scrollDim:
      BACKDROP_DIM.opening +
      (BACKDROP_DIM.gallery - BACKDROP_DIM.opening) * opening +
      (BACKDROP_DIM.epilogue - BACKDROP_DIM.gallery) * epilogue,
    almondTint: ALMOND_TINT_PEAK * sectionTintEase(progress.almond),
    nightCafeTint: NIGHT_CAFE_TINT_PEAK * sectionTintEase(progress.nightCafe),
  };
}

function sectionOf(mainEl: HTMLElement, slug: RoomSlug): HTMLElement | null {
  return mainEl.querySelector<HTMLElement>(`#${slug}`);
}

function setupProgressTracking(mainEl: HTMLElement, callbacks: ExhibitionChoreographyCallbacks): void {
  ScrollTrigger.create({
    trigger: mainEl,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => callbacks.onProgress(self.progress),
  });
}

function setupRoomTracking(mainEl: HTMLElement, callbacks: ExhibitionChoreographyCallbacks): void {
  for (const room of ROOMS) {
    const section = sectionOf(mainEl, room.slug);
    if (!section) {
      continue;
    }
    ScrollTrigger.create({
      trigger: section,
      start: 'top 55%',
      end: 'bottom 55%',
      onEnter: () => callbacks.onRoomActive(room.id),
      onEnterBack: () => callbacks.onRoomActive(room.id),
    });
  }
}

interface BackdropSegment {
  slug: RoomSlug;
  key: keyof BackdropProgress;
  start: string;
  end: string;
}

const BACKDROP_SEGMENTS: readonly BackdropSegment[] = [
  { slug: 'abertura', key: 'opening', start: 'top top', end: 'bottom top' },
  { slug: 'madrugada', key: 'nightCafe', start: 'top bottom', end: 'bottom top' },
  { slug: 'fevereiro', key: 'almond', start: 'top bottom', end: 'bottom top' },
  { slug: 'epilogo', key: 'epilogue', start: 'top bottom', end: 'top top' },
];

/**
 * Each segment trigger only records its own progress, then the levels are recomputed
 * from all of them. An instant jump that updates every trigger in one pass therefore
 * lands on the correct levels no matter which trigger reports last.
 */
function setupBackdropTracking(mainEl: HTMLElement, callbacks: ExhibitionChoreographyCallbacks): void {
  const progress: BackdropProgress = { opening: 0, nightCafe: 0, almond: 0, epilogue: 0 };

  for (const segment of BACKDROP_SEGMENTS) {
    const section = sectionOf(mainEl, segment.slug);
    if (!section) {
      continue;
    }
    const record = (self: { progress: number }) => {
      progress[segment.key] = self.progress;
      callbacks.onBackdropChange(computeBackdropLevels(progress));
    };
    ScrollTrigger.create({
      trigger: section,
      start: segment.start,
      end: segment.end,
      onUpdate: record,
      onRefresh: record,
    });
  }
}

function setupHeadingReveals(mainEl: HTMLElement): void {
  for (const heading of mainEl.querySelectorAll('.js-reveal-heading')) {
    gsap.from(heading, {
      opacity: 0,
      y: 22,
      duration: 0.8,
      ease: 'power2.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: heading, start: 'top 85%', once: true },
    });
  }
}

function measurePathLength(element: Element): number | null {
  const candidate = element as Partial<SVGGeometryElement>;
  if (typeof candidate.getTotalLength !== 'function') {
    return null;
  }
  try {
    const length = candidate.getTotalLength();
    return Number.isFinite(length) && length > 0 ? length : null;
  } catch {
    return null;
  }
}

/** Dashed strokes keep their own dash pattern, so only solid strokes are traced. */
function collectDrawablePaths(svg: SVGSVGElement): Element[] {
  const drawable: Element[] = [];
  for (const element of svg.querySelectorAll('.js-draw-path:not([stroke-dasharray])')) {
    const length = measurePathLength(element);
    if (length !== null) {
      gsap.set(element, { strokeDasharray: length, strokeDashoffset: length });
      drawable.push(element);
    }
  }
  return drawable;
}

function setupSvgPathReveals(mainEl: HTMLElement): void {
  for (const svg of mainEl.querySelectorAll('svg')) {
    const paths = collectDrawablePaths(svg);
    if (paths.length === 0) {
      continue;
    }
    gsap.to(paths, {
      strokeDashoffset: 0,
      duration: 1.1,
      stagger: { amount: 0.6 },
      ease: 'power2.out',
      clearProps: 'strokeDasharray,strokeDashoffset',
      scrollTrigger: { trigger: svg, start: 'top 85%', once: true },
    });
  }
}

/**
 * Registers every ScrollTrigger for the exhibition: progress, active-room tracking,
 * the scroll-driven Starry Night dim/tint and (unless reduced motion) heading/SVG reveals.
 * Call inside `gsap.context` so a single `revert()` tears everything down.
 */
export function registerExhibitionChoreography(
  mainEl: HTMLElement,
  callbacks: ExhibitionChoreographyCallbacks,
): void {
  gsap.registerPlugin(ScrollTrigger);
  setupProgressTracking(mainEl, callbacks);
  setupRoomTracking(mainEl, callbacks);
  setupBackdropTracking(mainEl, callbacks);

  if (!prefersReducedMotion()) {
    setupHeadingReveals(mainEl);
    setupSvgPathReveals(mainEl);
  }

  ScrollTrigger.refresh();
}

/**
 * Re-measures every trigger once web fonts settle, since late font swaps shift
 * section heights. Returns a cancel function; a no-op where `document.fonts` is missing.
 */
export function scheduleFontsRefresh(): () => void {
  const fontsReady = typeof document === 'undefined' ? undefined : document.fonts?.ready;
  if (!fontsReady) {
    return () => {};
  }
  let cancelled = false;
  void fontsReady.then(() => {
    if (!cancelled) {
      ScrollTrigger.refresh();
    }
  });
  return () => {
    cancelled = true;
  };
}
