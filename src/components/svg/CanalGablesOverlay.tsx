import type { JSX } from 'react';
import { prefersReducedMotion } from '../../lib/reducedMotion';

export type GableType = 'trap' | 'klok' | 'hals' | 'tuit';

export interface CanalGablesOverlayProps {
  activeGable: GableType;
  showOpVlucht: boolean;
}

interface GableGeometry {
  readonly silhouette: string;
  readonly trim: string;
  readonly hookY: number;
}

const GABLE_GEOMETRIES: Record<GableType, GableGeometry> = {
  trap: {
    silhouette:
      'M 104 148 L 104 128 L 120 128 L 120 108 L 136 108 L 136 88 L 150 88 L 150 70 L 170 70 L 170 88 L 184 88 L 184 108 L 200 108 L 200 128 L 216 128 L 216 148',
    trim: 'M 114 148 L 206 148',
    hookY: 82,
  },
  klok: {
    silhouette:
      'M 104 148 C 106 126, 124 124, 130 104 C 136 84, 144 68, 160 66 C 176 68, 184 84, 190 104 C 196 124, 214 126, 216 148',
    trim: 'M 140 78 C 150 72, 170 72, 180 78',
    hookY: 78,
  },
  hals: {
    silhouette:
      'M 104 148 L 136 148 L 136 88 L 160 68 L 184 88 L 184 148 L 216 148',
    trim:
      'M 108 148 C 110 126, 124 122, 136 116 M 212 148 C 210 126, 196 122, 184 116',
    hookY: 80,
  },
  tuit: {
    silhouette:
      'M 104 148 L 146 74 L 146 64 L 174 64 L 174 74 L 216 148',
    trim: 'M 146 74 L 174 74',
    hookY: 76,
  },
};

const FACADE_WINDOWS = [
  { x: 148, y: 126, w: 24, h: 18 },
  { x: 118, y: 164, w: 28, h: 36 },
  { x: 174, y: 164, w: 28, h: 36 },
  { x: 118, y: 214, w: 28, h: 36 },
  { x: 174, y: 214, w: 28, h: 36 },
] as const;

/**
 * Architectural golden SVG overlay tracing Amsterdam's 4 classical canal gable
 * silhouettes, hoisting hook (`hijsbalk`), and optional `op vlucht` forward lean.
 */
export function CanalGablesOverlay({
  activeGable,
  showOpVlucht,
}: CanalGablesOverlayProps): JSX.Element {
  const geometry = GABLE_GEOMETRIES[activeGable];
  const reducedMotion = prefersReducedMotion();

  return (
    <svg
      viewBox="0 0 320 320"
      aria-hidden="true"
      data-testid="canal-gables-overlay"
      data-gable={activeGable}
      data-op-vlucht={showOpVlucht ? 'true' : 'false'}
      className="golden-line-glow h-full w-full overflow-visible"
    >
      <g
        fill="none"
        stroke="#f0c259"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          transformOrigin: '160px 264px',
          transform: showOpVlucht ? 'skewX(-2.2deg)' : 'none',
          transition: reducedMotion
            ? 'none'
            : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Facade body walls and cornice */}
        <path
          d="M 104 148 L 104 264 M 216 148 L 216 264 M 98 264 L 222 264"
          strokeWidth="2.2"
          strokeOpacity="0.95"
          className="js-draw-path"
        />

        {/* Active gable silhouette */}
        <path
          d={geometry.silhouette}
          strokeWidth="3.4"
          className="js-draw-path"
        />
        <path
          d={geometry.trim}
          strokeWidth="2"
          strokeOpacity="0.9"
          className="js-draw-path"
        />

        {/* Multi-pane canal house windows */}
        {FACADE_WINDOWS.map((win, index) => (
          <g key={index} strokeOpacity="0.82" strokeWidth="1.7">
            <rect
              x={win.x}
              y={win.y}
              width={win.w}
              height={win.h}
              className="js-draw-path"
            />
            <line
              x1={win.x + win.w / 2}
              y1={win.y}
              x2={win.x + win.w / 2}
              y2={win.y + win.h}
              className="js-draw-path"
            />
          </g>
        ))}

        {/* Hoisting beam & iron hook (hijsbalk) */}
        <line
          x1="160"
          y1={geometry.hookY}
          x2="160"
          y2={geometry.hookY + 18}
          stroke="#df8b42"
          strokeWidth="2.6"
          className="js-draw-path"
        />
        <path
          d={`M 160 ${geometry.hookY + 18} C 165 ${geometry.hookY + 21}, 164 ${geometry.hookY + 27}, 158 ${geometry.hookY + 26}`}
          stroke="#df8b42"
          strokeWidth="2.6"
          className="js-draw-path"
        />
        <circle
          cx="160"
          cy={geometry.hookY}
          r="4"
          fill="#081020"
          stroke="#f0c259"
          strokeWidth="2.2"
        />
      </g>

      {/* Canal water reflection lines */}
      <path
        d="M 58 272 Q 108 268 160 272 T 262 272 M 82 281 Q 124 278 160 281 T 238 281"
        fill="none"
        stroke="#f0c259"
        strokeOpacity="0.72"
        strokeWidth="1.9"
        strokeLinecap="round"
        className="js-draw-path"
      />

      {/* Side-elevation plumb vs op vlucht forward lean study */}
      {showOpVlucht ? (
        <g data-testid="op-vlucht-guide" fill="none" strokeLinecap="round">
          <line
            x1="242"
            y1="74"
            x2="242"
            y2="264"
            stroke="#f5ecda"
            strokeOpacity="0.82"
            strokeWidth="1.8"
            strokeDasharray="6 6"
            className="js-draw-path"
          />
          <line
            x1="255"
            y1="74"
            x2="242"
            y2="264"
            stroke="#f0c259"
            strokeWidth="3"
            className="js-draw-path"
          />
          <line
            x1="255"
            y1="74"
            x2="263"
            y2="74"
            stroke="#df8b42"
            strokeWidth="2.6"
            className="js-draw-path"
          />
          <line
            x1="263"
            y1="74"
            x2="263"
            y2="210"
            stroke="#df8b42"
            strokeOpacity="0.88"
            strokeWidth="1.7"
            strokeDasharray="4.5 6"
            className="js-draw-path"
          />
          <path
            d="M 242 214 A 48 48 0 0 1 246 214.5"
            stroke="#f0c259"
            strokeWidth="2.3"
          />
          <text
            x="248"
            y="64"
            fill="#f0c259"
            fontSize="9"
            letterSpacing="0.12em"
            textAnchor="middle"
          >
            OP VLUCHT ~3°
          </text>
        </g>
      ) : null}
    </svg>
  );
}
