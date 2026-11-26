import type { JSX } from 'react';

/** Interlocked ⚤: Venus cross towards the lower left, Mars arrow towards the upper right. */
export function VenusMarsMark(): JSX.Element {
  return (
    <svg data-testid="night-photo-mark" aria-hidden="true" focusable="false" viewBox="0 0 120 120"
      className="night-photo-mark" fill="none" stroke="var(--color-gold)" strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round">
      <circle cx="50" cy="70" r="22" />
      <circle cx="70" cy="50" r="22" />
      <path d="M 34.4 85.6 L 20 100 M 20.2 85.8 L 34.2 99.8" />
      <path d="M 85.6 34.4 L 100 20 M 88 20 H 100 V 32" />
    </svg>
  );
}
