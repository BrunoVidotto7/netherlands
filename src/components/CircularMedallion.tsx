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
  /** Layout-only classes for the outer `<figure>` (ordering, stagger offsets). */
  className?: string;
}

/**
 * Featured medallion diameters. Below `xl` (1280px) rooms stack, so widths
 * track the viewport (lg ≈ 86vw on a 375px phone, leaving room for the
 * orbital rings inside the 20px gutter). From `xl` up two circles sit side by
 * side, so widths scale with `vw` up to their large-desktop caps.
 */
export const MEDALLION_SIZE_CLASSES: Record<MedallionSize, string> = {
  sm: 'w-[min(66vw,20rem)] xl:w-[clamp(14rem,19vw,21rem)]',
  md: 'w-[min(78vw,28rem)] xl:w-[clamp(24rem,34vw,30rem)]',
  lg: 'w-[min(86vw,34rem)] xl:w-[clamp(30rem,43vw,38rem)]',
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
  className = '',
}: CircularMedallionProps): JSX.Element {
  const reducedMotion = prefersReducedMotion();
  const motionClass = reducedMotion ? '' : MOTION_CLASSES[motion];
  const toneClass =
    tone === 'photo'
      ? 'medallion-photo-grade'
      : 'brightness-[0.96] contrast-[1.03]';
  const dimClass = dimImage ? 'opacity-60 brightness-75' : 'opacity-100';

  return (
    <figure className={`relative m-0 flex flex-col items-center ${className}`}>
      <div
        data-medallion-size={size}
        className={`relative aspect-square ${MEDALLION_SIZE_CLASSES[size]} ${motionClass}`}
      >
        <div
          aria-hidden="true"
          data-testid="medallion-orbit-outer"
          style={{ borderRadius: '50%' }}
          className="medallion-orbit-ring medallion-orbit-ring-outer pointer-events-none absolute rounded-full"
        />
        <div
          aria-hidden="true"
          data-testid="medallion-orbit-inner"
          style={{ borderRadius: '50%' }}
          className="medallion-orbit-ring pointer-events-none absolute -inset-3 rounded-full"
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
        <figcaption className="eyebrow-label mt-[clamp(1.75rem,3.4vw,2.75rem)] max-w-[22rem] text-center leading-relaxed text-[var(--color-cream-muted)]">
          {label}
        </figcaption>
      ) : null}
    </figure>
  );
}
