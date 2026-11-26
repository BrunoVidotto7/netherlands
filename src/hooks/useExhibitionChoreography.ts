import { type RefObject, useEffect, useState } from 'react';
import gsap from 'gsap';
import type { RoomId } from '../content/rooms';
import {
  type BackdropLevels,
  INITIAL_BACKDROP_LEVELS,
  registerExhibitionChoreography,
} from '../lib/exhibitionChoreography';
import { shouldUnlockEpilogue } from '../lib/navigationState';

export interface ExhibitionChoreographyState {
  activeRoom: RoomId;
  epilogueUnlocked: boolean;
  scrollProgress: number;
  backdrop: BackdropLevels;
}

const PRECISION = 1000;

function quantize(value: number): number {
  const clamped = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  return Math.round(clamped * PRECISION) / PRECISION;
}

function sameLevels(a: BackdropLevels, b: BackdropLevels): boolean {
  return a.scrollDim === b.scrollDim && a.almondTint === b.almondTint;
}

/**
 * Once `enabled`, registers the exhibition ScrollTriggers inside a `gsap.context`
 * scoped to `rootRef` and exposes active room, spoiler lock, progress and backdrop
 * levels. Values are quantized so per-frame scroll updates only re-render on change.
 */
export function useExhibitionChoreography(
  enabled: boolean,
  rootRef: RefObject<HTMLElement | null>,
  mainRef: RefObject<HTMLElement | null>,
): ExhibitionChoreographyState {
  const [activeRoom, setActiveRoom] = useState<RoomId>(1);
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
        onProgress: (progress) => setScrollProgress(quantize(progress)),
        onRoomActive: (room) => {
          setActiveRoom(room);
          setEpilogueUnlocked((unlocked) => shouldUnlockEpilogue(room, unlocked));
        },
        onBackdropChange: (levels) => {
          const next = { scrollDim: quantize(levels.scrollDim), almondTint: quantize(levels.almondTint) };
          setBackdrop((prev) => (sameLevels(prev, next) ? prev : next));
        },
      });
    }, rootEl);

    return () => ctx.revert();
  }, [enabled, rootRef, mainRef]);

  return { activeRoom, epilogueUnlocked, scrollProgress, backdrop };
}
