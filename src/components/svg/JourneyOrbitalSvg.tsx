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

/* Palette tokens go through `style` because SVG presentation attributes don't resolve `var()` reliably. */
const GOLD = 'var(--color-gold)';
const AMBER = 'var(--color-amber)';
const HAIRLINE = 'var(--color-hairline)';
const MIDNIGHT = 'var(--color-midnight)';
const CREAM = 'var(--color-cream)';

const ORBIT_PATH = 'M 64 176 Q 280 -64 496 176';
const LABEL_STYLE = {
  fontFamily: 'var(--font-sans)',
  fontSize: 13,
  fontWeight: 500,
  letterSpacing: '0.16em',
} as const;

const JOURNEY_NODES: readonly JourneyNode[] = [
  { label: 'BRASIL', cx: 64, cy: 176, labelX: 28, labelY: 208, anchor: 'start', accent: AMBER },
  {
    label: 'INÍCIO DE FEVEREIRO',
    cx: 280,
    cy: 56,
    labelX: 280,
    labelY: 30,
    anchor: 'middle',
    accent: GOLD,
  },
  {
    label: 'AMSTERDAM · NOSSA CASA',
    cx: 496,
    cy: 176,
    labelX: 532,
    labelY: 208,
    anchor: 'end',
    accent: GOLD,
  },
];

function JourneyNodeMark({ node }: { node: JourneyNode }): JSX.Element {
  return (
    <g>
      <circle cx={node.cx} cy={node.cy} r="11" strokeWidth="1.5" style={{ fill: 'none', stroke: HAIRLINE }} />
      <circle cx={node.cx} cy={node.cy} r="5.5" strokeWidth="2.4" style={{ fill: MIDNIGHT, stroke: node.accent }} />
      <circle cx={node.cx} cy={node.cy} r="2.2" style={{ fill: node.accent, stroke: 'none' }} />
      <text
        x={node.labelX}
        y={node.labelY}
        textAnchor={node.anchor}
        style={{ ...LABEL_STYLE, fill: CREAM }}
      >
        {node.label}
      </text>
    </g>
  );
}

const STAR_STYLE = { fill: GOLD, stroke: 'none' } as const;

function TravellingStar({ animated }: { animated: boolean }): JSX.Element {
  if (!animated) {
    return <circle cx="280" cy="56" r="4.2" style={STAR_STYLE} data-testid="journey-star" />;
  }
  return (
    <circle r="4.2" style={STAR_STYLE} data-testid="journey-star">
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
      {/* Static layer: the glow filter is rasterised once, never per animation frame. */}
      <g className="golden-line-glow" data-testid="journey-glow-layer">
        <g strokeLinecap="round" style={{ fill: 'none', stroke: GOLD }}>
          {/* Faint concentric orbits echoing the Starry Night swirls */}
          <ellipse cx="280" cy="150" rx="250" ry="96" strokeOpacity="0.2" strokeWidth="1.5" />
          <ellipse cx="280" cy="150" rx="196" ry="70" strokeOpacity="0.14" strokeWidth="1.5" strokeDasharray="3 8" />

          {/* The crossing itself */}
          <path d={ORBIT_PATH} strokeWidth="3" strokeOpacity="1" className="js-draw-path" />
          <path
            d={ORBIT_PATH}
            style={{ stroke: AMBER }}
            strokeWidth="1.7"
            strokeOpacity="0.72"
            strokeDasharray="4.5 9"
            transform="translate(0 7)"
            className="js-draw-path"
          />
        </g>

        {JOURNEY_NODES.map((node) => (
          <JourneyNodeMark key={node.label} node={node} />
        ))}
      </g>

      {/* Kept outside the filtered layer so its endless motion never re-blurs the diagram. */}
      <TravellingStar animated={animated} />
    </svg>
  );
}
