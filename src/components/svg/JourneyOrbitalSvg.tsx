import type { JSX } from 'react';

export interface JourneyOrbitalSvgProps {
  /** Animates a golden star travelling along the arc; disable for reduced motion / paused sky. */
  animated?: boolean;
}

interface JourneyNode {
  readonly label: string;
  readonly cx: number;
  readonly cy: number;
  readonly labelX: number;
  readonly labelY: number;
  readonly anchor: 'start' | 'middle' | 'end';
  readonly accent: string;
}

const ORBIT_PATH = 'M 64 176 Q 280 -64 496 176';
const LABEL_STYLE = {
  fontFamily: 'var(--font-sans)',
  fontSize: 13,
  fontWeight: 500,
  letterSpacing: '0.16em',
} as const;

const JOURNEY_NODES: readonly JourneyNode[] = [
  { label: 'BRASIL', cx: 64, cy: 176, labelX: 28, labelY: 208, anchor: 'start', accent: '#df8b42' },
  {
    label: 'INÍCIO DE FEVEREIRO',
    cx: 280,
    cy: 56,
    labelX: 280,
    labelY: 30,
    anchor: 'middle',
    accent: '#f0c259',
  },
  {
    label: 'AMSTERDAM · NOSSA CASA',
    cx: 496,
    cy: 176,
    labelX: 532,
    labelY: 208,
    anchor: 'end',
    accent: '#f0c259',
  },
];

function JourneyNodeMark({ node }: { node: JourneyNode }): JSX.Element {
  return (
    <g>
      <circle cx={node.cx} cy={node.cy} r="11" fill="none" stroke="rgba(240, 194, 89, 0.28)" strokeWidth="1" />
      <circle cx={node.cx} cy={node.cy} r="5" fill="#081020" stroke={node.accent} strokeWidth="1.6" />
      <circle cx={node.cx} cy={node.cy} r="1.8" fill={node.accent} stroke="none" />
      <text
        x={node.labelX}
        y={node.labelY}
        textAnchor={node.anchor}
        fill="#f5ecda"
        style={LABEL_STYLE}
      >
        {node.label}
      </text>
    </g>
  );
}

function TravellingStar({ animated }: { animated: boolean }): JSX.Element {
  if (!animated) {
    return <circle cx="280" cy="56" r="3.2" fill="#f0c259" stroke="none" data-testid="journey-star" />;
  }
  return (
    <circle r="3.2" fill="#f0c259" stroke="none" data-testid="journey-star">
      <animateMotion dur="7.4s" repeatCount="indefinite" path={ORBIT_PATH} rotate="auto" />
    </circle>
  );
}

/**
 * Golden orbital diagram of the crossing: `BRASIL` ── `INÍCIO DE FEVEREIRO` ──
 * `AMSTERDAM · NOSSA CASA`, traced as one luminous arc under the spiral sky.
 */
export function JourneyOrbitalSvg({ animated = true }: JourneyOrbitalSvgProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 560 230"
      role="img"
      aria-label="Travessia: Brasil, início de fevereiro, Amsterdam · nossa casa"
      data-testid="journey-orbital-svg"
      data-animated={animated ? 'true' : 'false'}
      className="h-auto w-full overflow-visible"
    >
      <g fill="none" stroke="#f0c259" strokeLinecap="round">
        {/* Faint concentric orbits echoing the Starry Night swirls */}
        <ellipse cx="280" cy="150" rx="250" ry="96" strokeOpacity="0.12" strokeWidth="1" />
        <ellipse cx="280" cy="150" rx="196" ry="70" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="2 6" />

        {/* The crossing itself */}
        <path d={ORBIT_PATH} strokeWidth="1.8" strokeOpacity="0.9" className="js-draw-path" />
        <path
          d={ORBIT_PATH}
          stroke="#df8b42"
          strokeWidth="1"
          strokeOpacity="0.5"
          strokeDasharray="3 7"
          transform="translate(0 7)"
          className="js-draw-path"
        />
      </g>

      {JOURNEY_NODES.map((node) => (
        <JourneyNodeMark key={node.label} node={node} />
      ))}

      <TravellingStar animated={animated} />
    </svg>
  );
}
