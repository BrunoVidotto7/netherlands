import type { CSSProperties } from 'react';

export interface OmafietsRiderProps {
  wheelDegrees: number;
}

const WHEEL_RADIUS = 9.5;
const SPOKE_ANGLES_DEG = [0, 45, 90, 135];

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g className="progress-rider-wheel">
      <circle cx={cx} cy={cy} r={WHEEL_RADIUS} strokeWidth={1.3} />
      {SPOKE_ANGLES_DEG.map((angle) => {
        const dx = Math.cos((angle * Math.PI) / 180) * (WHEEL_RADIUS - 0.6);
        const dy = Math.sin((angle * Math.PI) / 180) * (WHEEL_RADIUS - 0.6);
        return (
          <line key={angle} x1={cx - dx} y1={cy - dy} x2={cx + dx} y2={cy + dy} strokeWidth={0.6} />
        );
      })}
      <circle cx={cx} cy={cy} r={1.1} fill="currentColor" stroke="none" />
    </g>
  );
}

/** Classic step-through Dutch bicycle in plain gold strokes; wheels turn via `--rider-wheel-turn`. */
export function OmafietsRider({ wheelDegrees }: OmafietsRiderProps) {
  return (
    <svg
      viewBox="0 0 56 32"
      aria-hidden="true"
      focusable="false"
      className="block h-auto w-full text-[var(--color-gold)]"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ '--rider-wheel-turn': `${wheelDegrees}deg` } as CSSProperties}
    >
      <Wheel cx={11} cy={21} />
      <Wheel cx={45} cy={21} />
      <g strokeWidth={1.4}>
        <path d="M40.5 13 Q31 17 25.2 23" />
        <path d="M39.8 10 Q30 13.5 23.8 18" />
        <path d="M21.5 9.5 L25 23 L11 21 L21.8 10.8" />
        <path d="M39 7.5 L41 13 L45 21" />
        <path d="M39 7.5 L38.4 4.5 Q35 3.6 32.5 6.2" />
        <path d="M18.2 8.6 Q21 7.4 24.2 8.4" />
        <path d="M7 11.5 L21 11.5 M9 11.5 L11 21" strokeWidth={1} />
        <path d="M13.5 19.4 Q20 19.8 26.5 21.6" strokeWidth={1.8} />
      </g>
    </svg>
  );
}
