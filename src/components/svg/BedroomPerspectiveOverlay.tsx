import type { JSX } from 'react';

export interface BedroomPerspectiveOverlayProps {
  showPerspective: boolean;
}

const PERSPECTIVE_RAYS = [
  { x1: 146, y1: 148, x2: 36, y2: 244 },
  { x1: 146, y1: 148, x2: 88, y2: 274 },
  { x1: 146, y1: 148, x2: 46, y2: 48 },
  { x1: 174, y1: 152, x2: 196, y2: 274 },
  { x1: 174, y1: 152, x2: 282, y2: 242 },
  { x1: 174, y1: 152, x2: 276, y2: 46 },
] as const;

/**
 * Golden perspective diagram mapping the asymmetrical trapezoidal room corners
 * and dual converging vanishing points of Van Gogh's `Bedroom in Arles`.
 */
export function BedroomPerspectiveOverlay({
  showPerspective,
}: BedroomPerspectiveOverlayProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 320 320"
      aria-hidden="true"
      data-testid="bedroom-perspective-overlay"
      data-perspective={showPerspective ? 'true' : 'false'}
      className="golden-line-glow h-full w-full overflow-visible"
    >
      <g
        fill="none"
        stroke="#f0c259"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-opacity duration-500 motion-reduce:transition-none"
        style={{ opacity: showPerspective ? 1 : 0.42 }}
      >
        {/* Asymmetrical trapezoidal rear wall */}
        <path
          d="M 106 86 L 214 82 L 206 176 L 110 178 Z"
          strokeWidth="2.7"
          className="js-draw-path"
        />

        {/* Rear window frame */}
        <path
          d="M 140 100 L 176 98 L 175 148 L 141 149 Z"
          strokeWidth="1.9"
          strokeOpacity="0.88"
          className="js-draw-path"
        />

        {/* Embracing right-wall tilted frames */}
        <path
          d="M 224 88 L 258 76 L 260 116 L 224 122 Z"
          strokeWidth="2"
          strokeOpacity="0.9"
          className="js-draw-path"
        />

        {/* Horizon line */}
        <line
          x1="44"
          y1="150"
          x2="276"
          y2="150"
          stroke="#f5ecda"
          strokeOpacity={showPerspective ? 0.72 : 0.32}
          strokeWidth="1.7"
          strokeDasharray="7 7"
          className="js-draw-path"
        />

        {/* Diverging vanishing rays */}
        {PERSPECTIVE_RAYS.map((ray, index) => (
          <line
            key={index}
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            strokeWidth={showPerspective ? '2.3' : '1.4'}
            strokeOpacity={showPerspective ? 0.95 : 0.4}
            className="js-draw-path"
          />
        ))}

        {/* Dual convergence nodes */}
        {showPerspective ? (
          <g data-testid="bedroom-vanishing-nodes">
            <circle
              cx="146"
              cy="148"
              r="5"
              fill="#081020"
              stroke="#f0c259"
              strokeWidth="2.4"
            />
            <circle cx="146" cy="148" r="1.8" fill="#df8b42" stroke="none" />
            <circle
              cx="174"
              cy="152"
              r="5"
              fill="#081020"
              stroke="#f0c259"
              strokeWidth="2.4"
            />
            <circle cx="174" cy="152" r="1.8" fill="#df8b42" stroke="none" />
          </g>
        ) : null}
      </g>
    </svg>
  );
}
