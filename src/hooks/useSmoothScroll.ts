import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { prefersReducedMotion } from '../lib/reducedMotion';

export interface SmoothScrollControls {
  scrollToSection: (slug: string) => void;
  scrollToTop: () => void;
}

const SCROLL_DURATION_SEC = 1.15;
/** GSAP's built-in `ticker.lagSmoothing` defaults, restored when Lenis is torn down. */
const GSAP_DEFAULT_LAG_THRESHOLD_MS = 500;
const GSAP_DEFAULT_ADJUSTED_LAG_MS = 33;

function findSectionElement(slug: string): HTMLElement | null {
  if (typeof document === 'undefined') {
    return null;
  }

  return (
    document.getElementById(slug) ??
    Array.from(document.querySelectorAll<HTMLElement>('[data-room-slug]')).find(
      (element) => element.dataset.roomSlug === slug,
    ) ??
    null
  );
}

function getNativeScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth';
}

/**
 * Coordinates Lenis smooth scrolling with GSAP ScrollTrigger and falls back to
 * native scrolling when disabled or when reduced motion is requested.
 */
export function useSmoothScroll(enabled: boolean): SmoothScrollControls {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (!enabled || prefersReducedMotion()) {
      lenisRef.current = null;
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      autoRaf: false,
    });
    lenisRef.current = lenis;

    const unsubscribeScroll = lenis.on('scroll', ScrollTrigger.update);
    const onTick = (timeSeconds: number) => {
      lenis.raf(timeSeconds * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      gsap.ticker.lagSmoothing(GSAP_DEFAULT_LAG_THRESHOLD_MS, GSAP_DEFAULT_ADJUSTED_LAG_MS);
      unsubscribeScroll();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);

  const scrollToSection = useCallback((slug: string) => {
    const target = findSectionElement(slug);
    if (!target) {
      return;
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: SCROLL_DURATION_SEC });
      return;
    }

    target.scrollIntoView({ behavior: getNativeScrollBehavior(), block: 'start' });
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { duration: SCROLL_DURATION_SEC });
      return;
    }

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: getNativeScrollBehavior() });
    }
  }, []);

  return { scrollToSection, scrollToTop };
}
