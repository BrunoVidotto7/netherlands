import { type RefObject, useEffect, useState } from 'react';
import gsap from 'gsap';
import { getRoom, type RoomId } from '../content/rooms';
import {
  type BackdropLevels,
  INITIAL_BACKDROP_LEVELS,
  registerExhibitionChoreography,
  scheduleFontsRefresh,
} from '../lib/exhibitionChoreography';
import { shouldUnlockEpilogue } from '../lib/navigationState';

export interface ExhibitionChoreographyState {
  activeRoom: RoomId;
  epilogueUnlocked: boolean;
  scrollProgress: number;
  backdrop: BackdropLevels;
}

/** Backdrop dim/tint move in 0.01 steps; the progress hairline in 0.005 steps. */
const BACKDROP_STEPS = 100;
const PROGRESS_STEPS = 200;

function quantize(value: number, steps: number): number {
  const clamped = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  return Math.round(clamped * steps) / steps;
}

function sameLevels(a: BackdropLevels, b: BackdropLevels): boolean {
  return (
    a.scrollDim === b.scrollDim &&
    a.almondTint === b.almondTint &&
    a.nightCafeTint === b.nightCafeTint
  );
}

/**
 * Once `enabled`, registers the exhibition ScrollTriggers inside a `gsap.context`
 * scoped to `rootRef` (re-measured once web fonts settle) and exposes active room,
 * spoiler lock, progress and backdrop levels. Values are quantized so per-frame
 * scroll updates only re-render on a visible change.
 */
export function useExhibitionChoreography(
  enabled: boolean,
  rootRef: RefObject<HTMLElement | null>,
  mainRef: RefObject<HTMLElement | null>,
): ExhibitionChoreographyState {
  const [activeRoom, setActiveRoom] = useState<RoomId>(getRoom('abertura').id);
  const [epilogueUnlocked, setEpilogueUnlocked] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [backdrop, setBackdrop] = useState<BackdropLevels>(INITIAL_BACKDROP_LEVELS);

  useEffect(() => {
    const rootEl = rootRef.current;
    const mainEl = mainRef.current;
    if (!enabled || !rootEl || !mainEl) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      registerExhibitionChoreography(mainEl, {
        onProgress: (progress) => setScrollProgress(quantize(progress, PROGRESS_STEPS)),
        onRoomActive: (room) => {
          setActiveRoom(room);
          setEpilogueUnlocked((unlocked) => shouldUnlockEpilogue(room, unlocked));
        },
        onBackdropChange: (levels) => {
          const next = {
            scrollDim: quantize(levels.scrollDim, BACKDROP_STEPS),
            almondTint: quantize(levels.almondTint, BACKDROP_STEPS),
            nightCafeTint: quantize(levels.nightCafeTint, BACKDROP_STEPS),
          };
          setBackdrop((prev) => (sameLevels(prev, next) ? prev : next));
        },
      });
    }, rootEl);
    const cancelFontsRefresh = scheduleFontsRefresh();

    return () => {
      cancelFontsRefresh();
      ctx.revert();
    };
  }, [enabled, rootRef, mainRef]);

  return { activeRoom, epilogueUnlocked, scrollProgress, backdrop };
}
