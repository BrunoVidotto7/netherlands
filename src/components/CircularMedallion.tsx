import type { JSX, ReactNode } from 'react';
import { prefersReducedMotion } from '../lib/reducedMotion';

export type MedallionSize = 'sm' | 'md' | 'lg';
export type MedallionTone = 'painting' | 'photo';
export type MedallionMotion = 'drift' | 'lantern' | 'breeze' | 'none';

export interface CircularMedallionProps {
  src: string;
  alt: string;
  size?: MedallionSize;
  tone?: MedallionTone;
  motion?: MedallionMotion;
  dimImage?: boolean;
  overlay?: ReactNode;
  label?: string;
}

const SIZE_CLASSES: Record<MedallionSize, string> = {
  sm: 'w-[clamp(11.5rem,28vw,15.5rem)]',
  md: 'w-[clamp(14.5rem,35vw,21rem)]',
  lg: 'w-[clamp(17.5rem,44vw,26.5rem)]',
};

const MOTION_CLASSES: Record<MedallionMotion, string> = {
  drift: 'medallion-motion-drift',
  lantern: 'medallion-motion-lantern',
  breeze: 'medallion-motion-breeze',
  none: '',
};

/**
 * Renders a painting or Amsterdam city photograph inside an organic circular
 * medallion frame (`border-radius: 50%`) with optional golden SVG overlay.
 */
export function CircularMedallion({
  src,
  alt,
  size = 'md',
  tone = 'painting',
  motion = 'none',
  dimImage = false,
  overlay,
  label,
}: CircularMedallionProps): JSX.Element {
  const reducedMotion = prefersReducedMotion();
  const motionClass = reducedMotion ? '' : MOTION_CLASSES[motion];
  const toneClass =
    tone === 'photo'
      ? 'medallion-photo-grade'
      : 'brightness-[0.96] contrast-[1.03]';
  const dimClass = dimImage ? 'opacity-60 brightness-75' : 'opacity-100';

  return (
    <figure className="relative m-0 flex flex-col items-center">
      <div className={`relative aspect-square ${SIZE_CLASSES[size]} ${motionClass}`}>
        <div
          aria-hidden="true"
          style={{ borderRadius: '50%' }}
          className="pointer-events-none absolute -inset-3 rounded-full border border-[var(--color-hairline)] opacity-60"
        />

        <div
          data-medallion-tone={tone}
          style={{ borderRadius: '50%' }}
          className="medallion-orb relative h-full w-full rounded-full"
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover select-none transition-all duration-500 motion-reduce:transition-none ${toneClass} ${dimClass}`}
          />

          <div
            aria-hidden="true"
            style={{
              borderRadius: '50%',
              boxShadow: dimImage
                ? 'inset 0 0 56px rgba(8, 16, 32, 0.78)'
                : 'inset 0 0 38px rgba(8, 16, 32, 0.54)',
            }}
            className={`pointer-events-none absolute inset-0 rounded-full transition-colors duration-500 motion-reduce:transition-none ${
              dimImage ? 'bg-[rgba(8,16,32,0.34)]' : 'bg-transparent'
            }`}
          />

          {overlay ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {overlay}
            </div>
          ) : null}
        </div>
      </div>

      {label ? (
        <figcaption className="eyebrow-label mt-4 max-w-[20rem] text-center leading-relaxed text-[var(--color-cream-muted)]">
          {label}
        </figcaption>
      ) : null}
    </figure>
  );
}
