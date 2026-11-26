import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ROOMS, type RoomId } from '../content/rooms';
import { prefersReducedMotion } from './reducedMotion';

export interface BackdropLevels {
  scrollDim: number;
  almondTint: number;
}

export interface ExhibitionChoreographyCallbacks {
  onProgress: (progress: number) => void;
  onRoomActive: (room: RoomId) => void;
  onBackdropChange: (levels: BackdropLevels) => void;
}

/** Night veil over the sky: bright in Sala I, dimmed through II–V, deepest at VII. */
export const BACKDROP_DIM = {
  opening: 0,
  gallery: 0.54,
  epilogue: 0.62,
} as const;

/** Peak turquoise almond tint, reached mid-way through Sala VI. */
export const ALMOND_TINT_PEAK = 0.85;

export const INITIAL_BACKDROP_LEVELS: BackdropLevels = {
  scrollDim: BACKDROP_DIM.opening,
  almondTint: 0,
};

/** Rises 0 → 1 → 0 across the tween, so a single scrub fades the tint in and out. */
export function almondTintEase(progress: number): number {
  return Math.sin(Math.PI * Math.max(0, Math.min(1, progress)));
}

function sectionOf(mainEl: HTMLElement, slug: string): HTMLElement | null {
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

interface BackdropScrub {
  slug: string;
  from: Partial<BackdropLevels>;
  to: Partial<BackdropLevels>;
  start: string;
  end: string;
  ease: string | ((progress: number) => number);
}

const BACKDROP_SCRUBS: readonly BackdropScrub[] = [
  {
    slug: 'abertura',
    from: { scrollDim: BACKDROP_DIM.opening },
    to: { scrollDim: BACKDROP_DIM.gallery },
    start: 'top top',
    end: 'bottom top',
    ease: 'none',
  },
  {
    slug: 'fevereiro',
    from: { almondTint: 0 },
    to: { almondTint: ALMOND_TINT_PEAK },
    start: 'top bottom',
    end: 'bottom top',
    ease: almondTintEase,
  },
  {
    slug: 'epilogo',
    from: { scrollDim: BACKDROP_DIM.gallery },
    to: { scrollDim: BACKDROP_DIM.epilogue },
    start: 'top bottom',
    end: 'top top',
    ease: 'none',
  },
];

/**
 * Scrubs one shared proxy with scroll position; segments meet at the same values,
 * so they never fight over `scrollDim` regardless of which renders last.
 */
function setupBackdropScrub(mainEl: HTMLElement, callbacks: ExhibitionChoreographyCallbacks): void {
  const levels: BackdropLevels = { ...INITIAL_BACKDROP_LEVELS };
  const emit = () => callbacks.onBackdropChange({ ...levels });

  for (const scrub of BACKDROP_SCRUBS) {
    const section = sectionOf(mainEl, scrub.slug);
    if (!section) {
      continue;
    }
    gsap.fromTo(levels, { ...scrub.from }, {
      ...scrub.to,
      ease: scrub.ease,
      immediateRender: false,
      onUpdate: emit,
      scrollTrigger: { trigger: section, start: scrub.start, end: scrub.end, scrub: true },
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
 * the Starry Night dim/tint scrub and (unless reduced motion) heading/SVG reveals.
 * Call inside `gsap.context` so a single `revert()` tears everything down.
 */
export function registerExhibitionChoreography(
  mainEl: HTMLElement,
  callbacks: ExhibitionChoreographyCallbacks,
): void {
  gsap.registerPlugin(ScrollTrigger);
  setupProgressTracking(mainEl, callbacks);
  setupRoomTracking(mainEl, callbacks);
  setupBackdropScrub(mainEl, callbacks);

  if (!prefersReducedMotion()) {
    setupHeadingReveals(mainEl);
    setupSvgPathReveals(mainEl);
  }

  ScrollTrigger.refresh();
}
