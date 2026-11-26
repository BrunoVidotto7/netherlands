import { useEffect, useRef, type JSX, type MutableRefObject } from 'react';
import { prefersReducedMotion } from '../lib/reducedMotion';

export type CelebrationMode = 'ambient-petals' | 'celebration';

export interface CelebrationCanvasProps {
  mode: CelebrationMode;
  paused?: boolean;
}

interface PetalParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  spin: number;
  flipPhase: number;
  flipSpeed: number;
  swayPhase: number;
  alpha: number;
  color: string;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  twinklePhase: number;
  twinkleSpeed: number;
  alpha: number;
  color: string;
}

interface ParticleSystem {
  mode: CelebrationMode;
  petals: PetalParticle[];
  sparks: SparkParticle[];
  width: number;
  height: number;
}

const PETAL_COLORS = ['#f5ecda', '#f7f1e5', '#f3e1da', '#f0c259'] as const;
const SPARK_COLORS = ['#f0c259', '#df8b42', '#f5ecda'] as const;

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function getViewportSize(canvas: HTMLCanvasElement): { width: number; height: number; dpr: number } {
  const width = Math.max(1, canvas.clientWidth || window.innerWidth || 1024);
  const height = Math.max(1, canvas.clientHeight || window.innerHeight || 768);
  const rawDpr = window.devicePixelRatio || 1;
  const dpr = Math.max(1, Math.min(Number.isFinite(rawDpr) ? rawDpr : 1, 2));
  return { width, height, dpr };
}

function syncCanvasResolution(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
): { width: number; height: number } {
  const { width, height, dpr } = getViewportSize(canvas);
  const targetW = Math.max(1, Math.round(width * dpr));
  const targetH = Math.max(1, Math.round(height * dpr));

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { width, height };
}

function createPetal(width: number, height: number, initial: boolean): PetalParticle {
  const isGoldTip = Math.random() < 0.18;
  return {
    x: randomBetween(0, width),
    y: initial ? randomBetween(0, height) : randomBetween(-48, -12),
    vx: randomBetween(-10, 14),
    vy: randomBetween(20, 42),
    size: randomBetween(5.5, 11.5),
    rotation: randomBetween(0, Math.PI * 2),
    spin: randomBetween(-0.9, 0.9),
    flipPhase: randomBetween(0, Math.PI * 2),
    flipSpeed: randomBetween(1.4, 2.8),
    swayPhase: randomBetween(0, Math.PI * 2),
    alpha: isGoldTip ? randomBetween(0.45, 0.78) : randomBetween(0.4, 0.72),
    color: isGoldTip ? PETAL_COLORS[3] : PETAL_COLORS[Math.floor(Math.random() * 3)],
  };
}

function createSpark(width: number, height: number, initial: boolean): SparkParticle {
  return {
    x: randomBetween(0, width),
    y: initial ? randomBetween(0, height) : randomBetween(height + 10, height + 50),
    vx: randomBetween(-10, 10),
    vy: -randomBetween(26, 58),
    radius: randomBetween(1.4, 3.2),
    twinklePhase: randomBetween(0, Math.PI * 2),
    twinkleSpeed: randomBetween(2.2, 4.8),
    alpha: randomBetween(0.5, 0.92),
    color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)],
  };
}

function getParticleCounts(width: number, mode: CelebrationMode): { petals: number; sparks: number } {
  const isMobile = width < 768;
  if (mode === 'celebration') {
    return { petals: isMobile ? 36 : 56, sparks: isMobile ? 28 : 48 };
  }
  return { petals: isMobile ? 22 : 38, sparks: 0 };
}

function buildParticleSystem(width: number, height: number, mode: CelebrationMode): ParticleSystem {
  const { petals: petalCount, sparks: sparkCount } = getParticleCounts(width, mode);
  const petals = Array.from({ length: petalCount }, () => createPetal(width, height, true));
  const sparks = Array.from({ length: sparkCount }, () => createSpark(width, height, true));
  return { mode, petals, sparks, width, height };
}

function stepPetal(
  petal: PetalParticle,
  width: number,
  height: number,
  dtSec: number,
): void {
  petal.swayPhase += dtSec * 1.4;
  petal.flipPhase += dtSec * petal.flipSpeed;
  petal.rotation += dtSec * petal.spin;
  petal.x += (petal.vx + Math.sin(petal.swayPhase) * 14) * dtSec;
  petal.y += petal.vy * dtSec;

  if (petal.y > height + 28 || petal.x < -40 || petal.x > width + 40) {
    Object.assign(petal, createPetal(width, height, false));
  }
}

function drawPetal(ctx: CanvasRenderingContext2D, petal: PetalParticle): void {
  const tiltScale = 0.35 + 0.65 * Math.abs(Math.cos(petal.flipPhase));
  const r = petal.size;

  ctx.save();
  ctx.translate(petal.x, petal.y);
  ctx.rotate(petal.rotation);
  ctx.scale(1, tiltScale);
  ctx.globalAlpha = petal.alpha;
  ctx.fillStyle = petal.color;

  ctx.beginPath();
  ctx.moveTo(0, -r * 0.65);
  ctx.bezierCurveTo(r * 0.72, -r * 0.45, r * 0.78, r * 0.38, 0, r * 0.75);
  ctx.bezierCurveTo(-r * 0.78, r * 0.38, -r * 0.72, -r * 0.45, 0, -r * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function stepSpark(
  spark: SparkParticle,
  width: number,
  height: number,
  dtSec: number,
): void {
  spark.twinklePhase += dtSec * spark.twinkleSpeed;
  spark.x += (spark.vx + Math.cos(spark.twinklePhase * 0.7) * 6) * dtSec;
  spark.y += spark.vy * dtSec;

  if (spark.y < -28 || spark.x < -30 || spark.x > width + 30) {
    Object.assign(spark, createSpark(width, height, false));
  }
}

function drawSpark(ctx: CanvasRenderingContext2D, spark: SparkParticle): void {
  const twinkle = 0.5 + 0.5 * Math.sin(spark.twinklePhase);
  const alpha = spark.alpha * (0.45 + 0.55 * twinkle);
  const glowRadius = spark.radius * 4.2;

  ctx.save();
  ctx.globalAlpha = alpha * 0.45;
  const gradient = ctx.createRadialGradient(
    spark.x,
    spark.y,
    0,
    spark.x,
    spark.y,
    glowRadius,
  );
  gradient.addColorStop(0, spark.color);
  gradient.addColorStop(1, 'rgba(8, 16, 32, 0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(spark.x, spark.y, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = alpha;
  ctx.fillStyle = spark.color;
  ctx.beginPath();
  ctx.arc(spark.x, spark.y, spark.radius * (0.75 + 0.35 * twinkle), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderSystemFrame(
  ctx: CanvasRenderingContext2D,
  system: ParticleSystem,
  advance: boolean,
  dtSec: number,
): void {
  ctx.clearRect(0, 0, system.width, system.height);

  for (const petal of system.petals) {
    if (advance) {
      stepPetal(petal, system.width, system.height, dtSec);
    }
    drawPetal(ctx, petal);
  }

  for (const spark of system.sparks) {
    if (advance) {
      stepSpark(spark, system.width, system.height, dtSec);
    }
    drawSpark(ctx, spark);
  }
}

function ensureParticleSystem(
  systemRef: MutableRefObject<ParticleSystem | null>,
  width: number,
  height: number,
  mode: CelebrationMode,
): ParticleSystem {
  const cached = systemRef.current;
  const needsRebuild =
    !cached || cached.mode !== mode || cached.width !== width || cached.height !== height;
  const next = needsRebuild ? buildParticleSystem(width, height, mode) : cached;
  systemRef.current = next;
  return next;
}

function startParticleLoop(
  ctx: CanvasRenderingContext2D,
  systemRef: MutableRefObject<ParticleSystem | null>,
): () => void {
  let rafId = 0;
  let lastMs: number | null = null;

  const tick = (nowMs: number): void => {
    const dtSec = lastMs === null ? 0.016 : Math.min(0.05, Math.max(0, (nowMs - lastMs) / 1000));
    lastMs = nowMs;
    if (systemRef.current) {
      renderSystemFrame(ctx, systemRef.current, true, dtSec);
    }
    rafId = window.requestAnimationFrame(tick);
  };

  rafId = window.requestAnimationFrame(tick);
  return () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
    }
  };
}

/**
 * Renders drifting almond-blossom petals (`'ambient-petals'`) or celebratory petals
 * paired with rising golden starlight sparks (`'celebration'`), cleanly halting
 * animation frames on pause, unmount, or `prefers-reduced-motion`.
 */
export function CelebrationCanvas({
  mode,
  paused = false,
}: CelebrationCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const systemRef = useRef<ParticleSystem | null>(null);
  const effectivePaused = paused || prefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      return undefined;
    }

    const size = syncCanvasResolution(canvas, ctx);
    const activeSystem = ensureParticleSystem(systemRef, size.width, size.height, mode);
    renderSystemFrame(ctx, activeSystem, false, 0);

    const handleResize = (): void => {
      const next = syncCanvasResolution(canvas, ctx);
      const resizedSystem = buildParticleSystem(next.width, next.height, mode);
      systemRef.current = resizedSystem;
      renderSystemFrame(ctx, resizedSystem, false, 0);
    };
    window.addEventListener('resize', handleResize);

    const stopLoop = effectivePaused ? undefined : startParticleLoop(ctx, systemRef);
    return () => {
      window.removeEventListener('resize', handleResize);
      stopLoop?.();
    };
  }, [mode, effectivePaused]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="celebration-canvas"
      data-mode={mode}
      data-paused={effectivePaused ? 'true' : 'false'}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
