import type { CSSProperties, JSX } from 'react';
import { PULSE_PERIOD_MS, PULSE_RING_DELAYS_MS, PULSE_STROKE_OPACITY } from '../../lib/technoPulse';

export interface TechnoPulseOverlayProps {
  animated: boolean;
  intensified: boolean;
}

const RING_INSETS = ['inset-[12%]', 'inset-[24%]', 'inset-[36%]'] as const;

/**
 * Static golden orbits (glow allowed) plus three plain rings that breathe on the
 * 124 BPM grid using only opacity/transform, so nothing animated carries a filter.
 */
export function TechnoPulseOverlay({ animated, intensified }: TechnoPulseOverlayProps): JSX.Element {
  const strength = intensified ? PULSE_STROKE_OPACITY.intensified : PULSE_STROKE_OPACITY.calm;
  return (
    <div data-testid="techno-pulse-overlay" data-animated={String(animated)} data-intensified={String(intensified)}
      aria-hidden="true" className="relative h-full w-full">
      <svg viewBox="0 0 320 320" className="absolute inset-0 h-full w-full" fill="none"
        stroke="var(--color-gold)" strokeWidth="1.6" strokeLinecap="round" strokeOpacity={strength}>
        <g data-testid="techno-glow-layer" className="golden-line-glow">
          <ellipse cx="160" cy="160" rx="134" ry="58" transform="rotate(-16 160 160)" />
          <ellipse cx="160" cy="160" rx="112" ry="42" transform="rotate(22 160 160)" />
          <path d="M 60 196 Q 108 120 168 140 Q 226 160 262 104" />
        </g>
      </svg>
      {RING_INSETS.map((inset, i) => (
        <span key={inset} data-testid="techno-pulse-ring"
          className={`techno-ring ${inset} ${animated ? 'techno-pulse-ring' : ''}`}
          style={{
            '--pulse-mix': `${Math.round(strength * 100)}%`,
            animationDuration: `${Math.round(PULSE_PERIOD_MS)}ms`,
            animationDelay: `${Math.round(PULSE_RING_DELAYS_MS[i])}ms`,
          } as CSSProperties} />
      ))}
    </div>
  );
}
