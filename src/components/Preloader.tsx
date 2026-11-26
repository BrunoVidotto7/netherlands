import { useEffect, useMemo, useRef, useState } from 'react';
import { preloadAssets } from '../lib/preloader';

export interface PreloaderProps {
  imageUrls: readonly string[];
  flowReadyPromise?: Promise<unknown>;
  onReady: () => void;
}

const STATUS_PHRASES = ['PREPARANDO A TELA', 'ALINHANDO AS PINCELADAS'] as const;
const PHRASE_CYCLE_MS = 1400;
const FADE_OUT_MS = 450;
const SPIRAL_RADIUS = 54;
const SPIRAL_CIRCUMFERENCE = Number((2 * Math.PI * SPIRAL_RADIUS).toFixed(2));

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function motionTransition(reducedMotion: boolean, value: string): string {
  return reducedMotion ? 'none' : value;
}

function scheduleFadeOut(reducedMotion: boolean, onComplete: () => void): () => void {
  const delay = reducedMotion ? 0 : FADE_OUT_MS;
  const timerId = setTimeout(onComplete, delay);
  return () => clearTimeout(timerId);
}

function usePhraseCycle(active: boolean): number {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    if (!active) {
      return;
    }

    const timerId = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % STATUS_PHRASES.length);
    }, PHRASE_CYCLE_MS);

    return () => clearInterval(timerId);
  }, [active]);

  return phraseIndex;
}

function startPreloadLifecycle(options: {
  imageUrls: readonly string[];
  flowReadyPromise?: Promise<unknown>;
  reducedMotion: boolean;
  onProgress: (pct: number) => void;
  onFadeStart: () => void;
  onComplete: () => void;
}): () => void {
  let cancelled = false;
  let cancelFade: (() => void) | undefined;

  void preloadAssets({
    imageUrls: options.imageUrls,
    extraTask: options.flowReadyPromise,
    onProgress: (pct) => {
      if (!cancelled) {
        options.onProgress(pct);
      }
    },
  }).then(() => {
    if (cancelled) {
      return;
    }

    options.onFadeStart();
    cancelFade = scheduleFadeOut(options.reducedMotion, () => {
      if (!cancelled) {
        options.onComplete();
      }
    });
  });

  return () => {
    cancelled = true;
    cancelFade?.();
  };
}

function usePreloaderSequence({
  imageUrls,
  flowReadyPromise,
  reducedMotion,
  onReady,
}: PreloaderProps & { reducedMotion: boolean }) {
  const [progress, setProgress] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const hasCalledReadyRef = useRef(false);
  const imageUrlsRef = useRef(imageUrls);
  imageUrlsRef.current = imageUrls;
  const imageUrlsKey = imageUrls.join('\0');

  useEffect(() => {
    return startPreloadLifecycle({
      imageUrls: imageUrlsRef.current,
      flowReadyPromise,
      reducedMotion,
      onProgress: setProgress,
      onFadeStart: () => {
        setProgress(100);
        setIsFadingOut(true);
      },
      onComplete: () => {
        if (hasCalledReadyRef.current) {
          return;
        }
        hasCalledReadyRef.current = true;
        onReadyRef.current();
      },
    });
  }, [imageUrlsKey, flowReadyPromise, reducedMotion]);

  return { progress, isFadingOut };
}

/**
 * Full-viewport nocturnal curtain that tracks asset readiness with a golden
 * starry spiral, tabular percentage counter, and smooth fade-out into the canvas.
 */
export function Preloader({ imageUrls, flowReadyPromise, onReady }: PreloaderProps) {
  const reducedMotion = useMemo(() => getPrefersReducedMotion(), []);
  const { progress, isFadingOut } = usePreloaderSequence({
    imageUrls,
    flowReadyPromise,
    reducedMotion,
    onReady,
  });
  const phraseIndex = usePhraseCycle(!isFadingOut);

  const clampedProgress = Math.max(0, Math.min(100, Math.round(progress)));
  const formattedCounter = String(clampedProgress).padStart(2, '0');
  const outerOffset = Number(
    (SPIRAL_CIRCUMFERENCE * (1 - clampedProgress / 100)).toFixed(2),
  );
  const innerOffset = 100 - clampedProgress;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Preparando a exposição Sterrennacht Amsterdam"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 select-none"
      style={{
        backgroundColor: 'var(--color-midnight, #081020)',
        backgroundImage:
          'radial-gradient(circle at 50% 45%, rgba(19, 37, 72, 0.45) 0%, #081020 72%)',
        opacity: isFadingOut ? 0 : 1,
        pointerEvents: isFadingOut ? 'none' : 'auto',
        transition: motionTransition(
          reducedMotion,
          `opacity ${FADE_OUT_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
        ),
      }}
    >
      <div className="relative flex flex-col items-center">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <svg
            viewBox="0 0 144 144"
            className="h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="sterren-spiral-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(240, 194, 89, 0.16)" />
                <stop offset="100%" stopColor="rgba(8, 16, 32, 0)" />
              </radialGradient>
            </defs>

            <circle cx="72" cy="72" r="62" fill="url(#sterren-spiral-glow)" />

            {/* Subtle orbital track */}
            <circle
              cx="72"
              cy="72"
              r={SPIRAL_RADIUS}
              fill="none"
              stroke="rgba(240, 194, 89, 0.18)"
              strokeWidth="1"
            />

            {/* Primary 0° -> 360° golden progress arc */}
            <circle
              data-testid="preloader-spiral-arc"
              cx="72"
              cy="72"
              r={SPIRAL_RADIUS}
              fill="none"
              stroke="var(--color-gold, #f0c259)"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray={SPIRAL_CIRCUMFERENCE}
              strokeDashoffset={outerOffset}
              transform="rotate(-90 72 72)"
              style={{
                transition: motionTransition(reducedMotion, 'stroke-dashoffset 220ms ease-out'),
              }}
            />

            {/* Inner Van Gogh starry spiral vortex */}
            <g
              className={
                reducedMotion ? undefined : 'motion-safe:animate-[spin_18s_linear_infinite]'
              }
              style={{ transformOrigin: '72px 72px' }}
            >
              <path
                d="M 72 72 C 74 68, 79 69, 79 74 C 79 81, 70 84, 65 78 C 58 70, 62 58, 72 56 C 85 53, 94 64, 91 77 C 87 92, 70 100, 56 93"
                fill="none"
                stroke="var(--color-gold, #f0c259)"
                strokeOpacity="0.68"
                strokeWidth="1.25"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray={100}
                strokeDashoffset={innerOffset}
                style={{
                  transition: motionTransition(reducedMotion, 'stroke-dashoffset 260ms ease-out'),
                }}
              />
              <circle cx="98" cy="48" r="1.4" fill="var(--color-gold, #f0c259)" opacity="0.85" />
              <circle cx="44" cy="92" r="1.2" fill="var(--color-cream, #f5ecda)" opacity="0.65" />
              <circle cx="52" cy="43" r="1" fill="var(--color-gold, #f0c259)" opacity="0.55" />
            </g>
          </svg>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex items-baseline gap-0.5">
              <span
                data-testid="preloader-percent"
                className="font-display tabular-nums text-3xl leading-none tracking-[0.06em] text-[var(--color-cream,#f5ecda)]"
              >
                {formattedCounter}
              </span>
              <span
                aria-hidden="true"
                className="font-sans text-[0.625rem] tracking-[0.14em] text-[var(--color-cream-muted,rgba(245,236,218,0.78))]"
              >
                %
              </span>
            </div>
          </div>
        </div>

        <p className="eyebrow-label mt-6 text-center text-[var(--color-cream-muted,rgba(245,236,218,0.78))] tracking-[0.22em]">
          {STATUS_PHRASES[phraseIndex]}
        </p>
      </div>
    </div>
  );
}
