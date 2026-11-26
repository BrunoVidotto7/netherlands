import type { JSX } from 'react';
import { prefersReducedMotion } from '../../lib/reducedMotion';

export interface DrawbridgeOverlayProps {
  lifted: boolean;
}

const LIFT_DEG = -34;
const ARM_LENGTH = 108;
const LIFT_RAD = (LIFT_DEG * Math.PI) / 180;
const CHAIN_DX = (ARM_LENGTH * (Math.cos(LIFT_RAD) - 1)).toFixed(2);
const CHAIN_DY = (ARM_LENGTH * Math.sin(LIFT_RAD)).toFixed(2);
const TRANSITION = 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)';

/**
 * Architectural SVG diagram of a Dutch `ophaalbrug` drawbridge parallelogram
 * linkage, animating the counterweight `balans`, pull chains, and `val` deck.
 */
export function DrawbridgeOverlay({ lifted }: DrawbridgeOverlayProps): JSX.Element {
  // The glow stays on the whole drawing so deck and lever keep their halo; it is
  // only re-rasterised during the one-shot 680ms lift transition, never in a loop.
  const rotation = lifted ? `rotate(${LIFT_DEG}deg)` : 'rotate(0deg)';
  const chainShift = lifted ? `translate(${CHAIN_DX}px, ${CHAIN_DY}px)` : 'translate(0px, 0px)';
  const transition = prefersReducedMotion() ? 'none' : TRANSITION;

  return (
    <svg
      viewBox="0 0 320 320"
      aria-hidden="true"
      data-testid="drawbridge-overlay"
      data-lifted={lifted ? 'true' : 'false'}
      className="golden-line-glow h-full w-full overflow-visible"
    >
      <g fill="none" stroke="#f0c259" strokeLinecap="round" strokeLinejoin="round">
        {/* Canal stone abutments & banks */}
        <path
          d="M 38 212 L 102 212 L 102 250 M 214 250 L 214 212 L 282 212"
          strokeWidth="2.4"
          strokeOpacity="0.95"
          className="js-draw-path"
        />

        {/* Canal water surface */}
        <path
          d="M 92 252 Q 158 248 224 252 M 116 263 Q 158 260 200 263"
          strokeOpacity="0.72"
          strokeWidth="1.9"
          className="js-draw-path"
        />

        {/* Overhead portal (hameipoort) */}
        <path
          d="M 102 212 L 102 108 M 82 212 L 102 138"
          strokeWidth="3"
          className="js-draw-path"
        />
        <circle
          cx="102"
          cy="108"
          r="4.5"
          fill="#081020"
          stroke="#f0c259"
          strokeWidth="2.4"
        />
        <circle
          cx="102"
          cy="212"
          r="4"
          fill="#081020"
          stroke="#f0c259"
          strokeWidth="2.4"
        />

        {/* Overhead counterweight lever beam (balans) */}
        <g
          style={{
            transformOrigin: '102px 108px',
            transform: rotation,
            transition,
          }}
        >
          <line
            x1="50"
            y1="108"
            x2="210"
            y2="108"
            strokeWidth="3.4"
            className="js-draw-path"
          />
          <line
            x1="50"
            y1="108"
            x2="102"
            y2="92"
            strokeWidth="1.9"
            strokeOpacity="0.85"
            className="js-draw-path"
          />
          <line
            x1="102"
            y1="92"
            x2="210"
            y2="108"
            strokeWidth="1.9"
            strokeOpacity="0.85"
            className="js-draw-path"
          />
          <rect
            x="40"
            y="102"
            width="16"
            height="14"
            rx="2"
            fill="rgba(240, 194, 89, 0.16)"
            stroke="#df8b42"
            strokeWidth="2.4"
            className="js-draw-path"
          />
        </g>

        {/* Tensioned suspension chain (hangketting) */}
        <g
          style={{
            transform: chainShift,
            transition,
          }}
        >
          <line
            x1="210"
            y1="108"
            x2="210"
            y2="212"
            stroke="#df8b42"
            strokeWidth="2.3"
            strokeDasharray="6 4.5"
            className="js-draw-path"
          />
          <circle cx="210" cy="108" r="3.2" fill="#f0c259" stroke="none" />
          <circle cx="210" cy="212" r="3.2" fill="#df8b42" stroke="none" />
        </g>

        {/* Movable bridge deck (val) */}
        <g
          style={{
            transformOrigin: '102px 212px',
            transform: rotation,
            transition,
          }}
        >
          <line
            x1="102"
            y1="212"
            x2="212"
            y2="212"
            strokeWidth="3.6"
            className="js-draw-path"
          />
          <line
            x1="102"
            y1="205"
            x2="210"
            y2="205"
            strokeWidth="1.7"
            strokeOpacity="0.82"
            className="js-draw-path"
          />
        </g>

        {/* Counterweight vector cue when lifted */}
        {lifted ? (
          <g data-testid="bridge-lift-vectors" stroke="#df8b42" strokeWidth="2">
            <path
              d="M 42 134 L 42 152 M 38 148 L 42 153 L 46 148"
              className="js-draw-path"
            />
            <path
              d="M 196 164 A 64 64 0 0 0 184 140"
              strokeDasharray="4.5 4.5"
              className="js-draw-path"
            />
          </g>
        ) : null}
      </g>
    </svg>
  );
}
