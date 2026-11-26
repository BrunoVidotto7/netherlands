import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { ROOM_IMAGES } from '../content/rooms';
import {
  STARRY_FLOW_HEIGHT,
  STARRY_FLOW_WIDTH,
  STARRY_SUAVE_PRESET,
  STARRY_VORTICES,
  computeStructureTensorField,
  imageUVToScreen,
  sampleFlowField,
  sampleImpastoColor,
  screenToImageUV,
  smoothstep,
  type FlowFieldResult,
} from '../lib/starryFlowField';
import {
  computeVeilWeights,
  drawStarryFrame,
  initStarryWebGL,
  type StarryGLResources,
} from '../lib/starryShader';

export interface StarryBackdropProps {
  scrollDim: number;
  almondTint: number;
  nightCafeTint: number;
  paused: boolean;
  showFlowLines: boolean;
  onFlowReady?: () => void;
}

interface UVPoint {
  u: number;
  v: number;
}

interface ImpastoStroke {
  u: number;
  v: number;
  life: number;
  maxLife: number;
  width: number;
  color: string;
  trail: UVPoint[];
}

interface PointerState {
  x: number;
  y: number;
  active: number;
  targetActive: number;
}

interface ViewportMetrics {
  width: number;
  height: number;
  texAspect: number;
  zoom: number;
}

interface LiveBackdropProps {
  scrollDim: number;
  almondTint: number;
  nightCafeTint: number;
  paused: boolean;
  showFlowLines: boolean;
}

interface BackdropEngine {
  gl: WebGLRenderingContext;
  glCanvas: HTMLCanvasElement;
  brushCanvas: HTMLCanvasElement;
  brushCtx: CanvasRenderingContext2D | null;
  resources: StarryGLResources | null;
  flowData: FlowFieldResult | null;
  strokes: ImpastoStroke[];
  streamlines: UVPoint[][];
  pointer: PointerState;
  simTimeSec: number;
  currentScrollDim: number;
  currentAlmondTint: number;
  currentNightCafeTint: number;
  ready: boolean;
  failed: boolean;
  disposed: boolean;
  rafId: number | null;
  lastFrameMs: number | null;
}

interface LoopControls {
  start: () => void;
  stop: () => void;
  drawStatic: () => void;
}

const GOLD_HEX = '#f0c259';
const STREAMLINE_STEPS = 18;
const STREAMLINE_STEP_DIST = 0.016;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.min(1, value));
}

function getAdaptiveStrokeCount(viewportWidth: number): number {
  return viewportWidth < 768 ? 280 : 600;
}

function getSafeViewportSize(): { width: number; height: number; dpr: number } {
  const width = Math.max(1, window.innerWidth || 0);
  const height = Math.max(1, window.innerHeight || 0);
  const rawDpr = window.devicePixelRatio || 1;
  const dpr = Math.max(1, Math.min(Number.isFinite(rawDpr) ? rawDpr : 1, 2));
  return { width, height, dpr };
}

function resizeCanvas(
  canvas: HTMLCanvasElement,
  targetW: number,
  targetH: number,
): void {
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
}

function syncCanvasDimensions(
  gl: WebGLRenderingContext,
  glCanvas: HTMLCanvasElement,
  brushCanvas: HTMLCanvasElement,
  brushCtx: CanvasRenderingContext2D | null,
): { width: number; height: number } {
  const { width, height, dpr } = getSafeViewportSize();
  const targetW = Math.max(1, Math.round(width * dpr));
  const targetH = Math.max(1, Math.round(height * dpr));

  resizeCanvas(glCanvas, targetW, targetH);
  gl.viewport(0, 0, glCanvas.width, glCanvas.height);

  resizeCanvas(brushCanvas, targetW, targetH);
  brushCtx?.setTransform(dpr, 0, 0, dpr, 0, 0);

  return { width, height };
}

function spawnImpastoStroke(
  flowData: FlowFieldResult,
  target?: ImpastoStroke,
): ImpastoStroke {
  const stroke: ImpastoStroke = target ?? {
    u: 0.5,
    v: 0.35,
    life: 0,
    maxLife: 100,
    width: 2,
    color: GOLD_HEX,
    trail: [],
  };

  for (let tries = 0; tries < 24; tries += 1) {
    const u = 0.02 + Math.random() * 0.96;
    const v = 0.02 + Math.random() * 0.68;
    const [, , w] = sampleFlowField(flowData, u, v);
    if (w > 0.35 || tries === 23) {
      stroke.u = u;
      stroke.v = v;
      stroke.life = 0;
      stroke.maxLife = 75 + Math.random() * 90;
      stroke.width = 1.6 + Math.random() * 2.4;
      stroke.color = sampleImpastoColor(flowData, u, v);
      stroke.trail = [{ u, v }];
      return stroke;
    }
  }
  return stroke;
}

function seedInitialTrail(stroke: ImpastoStroke, flowData: FlowFieldResult): void {
  for (let step = 0; step < 3; step += 1) {
    const [vx, vy, w] = sampleFlowField(flowData, stroke.u, stroke.v);
    if (w < 0.12) {
      break;
    }
    stroke.u += vx * STARRY_SUAVE_PRESET.particleSpeed * w * 4;
    stroke.v += vy * STARRY_SUAVE_PRESET.particleSpeed * w * flowData.texAspect * 4;
    stroke.trail.push({ u: stroke.u, v: stroke.v });
  }
}

function createImpastoStrokes(flowData: FlowFieldResult, count: number): ImpastoStroke[] {
  const strokes: ImpastoStroke[] = [];
  for (let i = 0; i < count; i += 1) {
    const stroke = spawnImpastoStroke(flowData);
    stroke.life = 12 + Math.random() * Math.max(10, stroke.maxLife - 24);
    seedInitialTrail(stroke, flowData);
    strokes.push(stroke);
  }
  return strokes;
}

function syncStrokePopulation(
  strokes: ImpastoStroke[],
  flowData: FlowFieldResult,
  targetCount: number,
): void {
  while (strokes.length < targetCount) {
    const stroke = spawnImpastoStroke(flowData);
    stroke.life = Math.random() * stroke.maxLife;
    seedInitialTrail(stroke, flowData);
    strokes.push(stroke);
  }
  if (strokes.length > targetCount) {
    strokes.length = targetCount;
  }
}

function applyPointerSwirl(
  vx: number,
  vy: number,
  u: number,
  v: number,
  pointerUV: [number, number],
  pointerActive: number,
  texAspect: number,
): [number, number] {
  if (pointerActive <= 0.02) {
    return [vx, vy];
  }
  const dx = (u - pointerUV[0]) * texAspect;
  const dy = v - pointerUV[1];
  const r = Math.hypot(dx, dy);
  if (r <= 0.0001 || r >= 0.25) {
    return [vx, vy];
  }
  const env = smoothstep(0, 0.035, r) * Math.exp(-(r * r) / (2 * 0.11 * 0.11));
  return [
    vx + (-dy / r / texAspect) * 1.4 * env * pointerActive,
    vy + (dx / r) * 1.4 * env * pointerActive,
  ];
}

function advanceStroke(
  stroke: ImpastoStroke,
  flowData: FlowFieldResult,
  pointerUV: [number, number],
  pointerActive: number,
): boolean {
  stroke.life += 1;
  const outOfBounds =
    stroke.life >= stroke.maxLife ||
    stroke.u < 0.005 ||
    stroke.u > 0.995 ||
    stroke.v < 0.005 ||
    stroke.v > 0.74;
  if (outOfBounds) {
    spawnImpastoStroke(flowData, stroke);
    return false;
  }

  const [rawVx, rawVy, w] = sampleFlowField(flowData, stroke.u, stroke.v);
  if (w < 0.12) {
    spawnImpastoStroke(flowData, stroke);
    return false;
  }

  const [vx, vy] = applyPointerSwirl(
    rawVx,
    rawVy,
    stroke.u,
    stroke.v,
    pointerUV,
    pointerActive,
    flowData.texAspect,
  );
  stroke.u += vx * STARRY_SUAVE_PRESET.particleSpeed * w;
  stroke.v += vy * STARRY_SUAVE_PRESET.particleSpeed * w * flowData.texAspect;
  stroke.trail.push({ u: stroke.u, v: stroke.v });
  if (stroke.trail.length > 7) {
    stroke.trail.shift();
  }
  return stroke.trail.length >= 2;
}

function strokeUVPolyline(
  ctx: CanvasRenderingContext2D,
  points: readonly UVPoint[],
  metrics: ViewportMetrics,
): void {
  if (points.length < 2) {
    return;
  }
  ctx.beginPath();
  const [x0, y0] = imageUVToScreen(
    points[0].u,
    points[0].v,
    metrics.width,
    metrics.height,
    metrics.texAspect,
    metrics.zoom,
  );
  ctx.moveTo(x0, y0);
  for (let k = 1; k < points.length; k += 1) {
    const [xk, yk] = imageUVToScreen(
      points[k].u,
      points[k].v,
      metrics.width,
      metrics.height,
      metrics.texAspect,
      metrics.zoom,
    );
    ctx.lineTo(xk, yk);
  }
  ctx.stroke();
}

function renderStrokeTrail(
  ctx: CanvasRenderingContext2D,
  stroke: ImpastoStroke,
  flowData: FlowFieldResult,
  metrics: ViewportMetrics,
  dimFade: number,
): void {
  if (stroke.trail.length < 2) {
    return;
  }
  const [, , w] = sampleFlowField(flowData, stroke.u, stroke.v);
  const alpha = Math.sin((stroke.life / stroke.maxLife) * Math.PI) * 0.42 * w * dimFade;
  if (alpha <= 0.01) {
    return;
  }

  ctx.strokeStyle = stroke.color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = stroke.width;
  strokeUVPolyline(ctx, stroke.trail, metrics);
}

function traceSingleStreamline(
  startU: number,
  startV: number,
  flowData: FlowFieldResult,
): UVPoint[] {
  const points: UVPoint[] = [{ u: startU, v: startV }];
  let u = startU;
  let v = startV;

  for (let step = 0; step < STREAMLINE_STEPS; step += 1) {
    const [vx1, vy1, w1] = sampleFlowField(flowData, u, v);
    if (w1 < 0.15) {
      break;
    }
    const midU = u + vx1 * STREAMLINE_STEP_DIST * 0.5;
    const midV = v + vy1 * STREAMLINE_STEP_DIST * flowData.texAspect * 0.5;
    const [vx2, vy2] = sampleFlowField(flowData, midU, midV);
    u += vx2 * STREAMLINE_STEP_DIST;
    v += vy2 * STREAMLINE_STEP_DIST * flowData.texAspect;
    if (u < 0.02 || u > 0.98 || v < 0.02 || v > 0.72) {
      break;
    }
    points.push({ u, v });
  }
  return points;
}

function trySeedStreamline(
  flowData: FlowFieldResult,
  row: number,
  col: number,
): UVPoint[] | null {
  const rowOffset = row % 2 === 0 ? 0.025 : -0.025;
  const u = Math.max(0.05, Math.min(0.95, 0.08 + col * 0.118 + rowOffset));
  const v = 0.09 + row * 0.12;
  const [, , w] = sampleFlowField(flowData, u, v);
  if (w < 0.35) {
    return null;
  }
  const line = traceSingleStreamline(u, v, flowData);
  return line.length >= 3 ? line : null;
}

function buildFlowStreamlines(flowData: FlowFieldResult): UVPoint[][] {
  const lines: UVPoint[][] = [];
  const cols = 8;
  const rows = 5;

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const line = trySeedStreamline(flowData, row, col);
      if (line) {
        lines.push(line);
      }
    }
  }
  return lines;
}

function setCanvasDash(
  ctx: CanvasRenderingContext2D,
  segments: number[],
  offset = 0,
): void {
  if (typeof ctx.setLineDash === 'function') {
    ctx.setLineDash(segments);
    ctx.lineDashOffset = offset;
  }
}

function drawVortexRings(
  ctx: CanvasRenderingContext2D,
  metrics: ViewportMetrics,
  dimFade: number,
  simTimeSec: number,
): void {
  ctx.strokeStyle = GOLD_HEX;
  ctx.fillStyle = GOLD_HEX;
  ctx.lineWidth = 0.95;

  for (let i = 0; i < STARRY_VORTICES.length; i += 1) {
    const vortex = STARRY_VORTICES[i];
    const [sx, sy] = imageUVToScreen(
      vortex.cx,
      vortex.cy,
      metrics.width,
      metrics.height,
      metrics.texAspect,
      metrics.zoom,
    );
    const [rx] = imageUVToScreen(
      vortex.cx + vortex.sigma,
      vortex.cy,
      metrics.width,
      metrics.height,
      metrics.texAspect,
      metrics.zoom,
    );
    const baseRadius = Math.max(10, Math.abs(rx - sx));

    setCanvasDash(ctx, [5, 7], -simTimeSec * 8 * Math.sign(vortex.strength));
    ctx.globalAlpha = 0.28 * dimFade;
    ctx.beginPath();
    ctx.arc(sx, sy, baseRadius * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = 0.18 * dimFade;
    ctx.beginPath();
    ctx.arc(sx, sy, baseRadius * 0.82, 0, Math.PI * 2);
    ctx.stroke();

    setCanvasDash(ctx, []);
    ctx.globalAlpha = 0.34 * dimFade;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFlowStreamlines(
  ctx: CanvasRenderingContext2D,
  streamlines: UVPoint[][],
  metrics: ViewportMetrics,
  dimFade: number,
  simTimeSec: number,
): void {
  ctx.strokeStyle = GOLD_HEX;
  ctx.lineWidth = 1.05;
  ctx.globalAlpha = 0.28 * dimFade;
  setCanvasDash(ctx, [16, 12], -simTimeSec * 14);

  for (let i = 0; i < streamlines.length; i += 1) {
    strokeUVPolyline(ctx, streamlines[i], metrics);
  }
  setCanvasDash(ctx, []);
}

function drawBrushOverlay(
  engine: BackdropEngine,
  metrics: ViewportMetrics,
  showFlowLines: boolean,
  advanceMotion: boolean,
): void {
  const { brushCtx, flowData, strokes, streamlines, pointer, currentScrollDim, simTimeSec } =
    engine;
  if (!brushCtx || !flowData) {
    return;
  }

  brushCtx.clearRect(0, 0, metrics.width, metrics.height);
  brushCtx.lineCap = 'round';
  brushCtx.lineJoin = 'round';

  const dimFade = Math.max(0.15, 1.0 - currentScrollDim * 0.65);
  const pointerUV = screenToImageUV(
    pointer.x * metrics.width,
    pointer.y * metrics.height,
    metrics.width,
    metrics.height,
    metrics.texAspect,
    metrics.zoom,
  );

  for (let i = 0; i < strokes.length; i += 1) {
    const stroke = strokes[i];
    if (advanceMotion && !advanceStroke(stroke, flowData, pointerUV, pointer.active)) {
      continue;
    }
    renderStrokeTrail(brushCtx, stroke, flowData, metrics, dimFade);
  }

  if (showFlowLines) {
    drawVortexRings(brushCtx, metrics, dimFade, simTimeSec);
    drawFlowStreamlines(brushCtx, streamlines, metrics, dimFade, simTimeSec);
  }

  brushCtx.globalAlpha = 1.0;
}

function renderBackdropFrame(
  engine: BackdropEngine,
  liveProps: LiveBackdropProps,
  advanceMotion: boolean,
  dtSec: number,
): void {
  if (!engine.ready || !engine.resources || !engine.flowData || engine.disposed) {
    return;
  }

  const targetDim = clamp01(liveProps.scrollDim);
  const targetTint = clamp01(liveProps.almondTint);
  const targetNightCafeTint = clamp01(liveProps.nightCafeTint);

  if (advanceMotion) {
    engine.simTimeSec += dtSec;
    engine.pointer.active += (engine.pointer.targetActive - engine.pointer.active) * 0.08;
    engine.currentScrollDim += (targetDim - engine.currentScrollDim) * 0.1;
    engine.currentAlmondTint += (targetTint - engine.currentAlmondTint) * 0.1;
    engine.currentNightCafeTint += (targetNightCafeTint - engine.currentNightCafeTint) * 0.1;
  } else {
    engine.currentScrollDim = targetDim;
    engine.currentAlmondTint = targetTint;
    engine.currentNightCafeTint = targetNightCafeTint;
  }

  const { width, height } = syncCanvasDimensions(
    engine.gl,
    engine.glCanvas,
    engine.brushCanvas,
    engine.brushCtx,
  );
  syncStrokePopulation(engine.strokes, engine.flowData, getAdaptiveStrokeCount(width));

  drawStarryFrame(engine.gl, engine.resources, {
    width,
    height,
    timeSec: engine.simTimeSec,
    cycle: STARRY_SUAVE_PRESET.cycle,
    amp: STARRY_SUAVE_PRESET.amp,
    pointerX: engine.pointer.x,
    pointerY: engine.pointer.y,
    pointerActive: engine.pointer.active,
    scrollDim: engine.currentScrollDim,
    almondTint: engine.currentAlmondTint,
    nightCafeTint: engine.currentNightCafeTint,
  });

  const zoom = 1.0 + engine.currentScrollDim * 0.08;
  drawBrushOverlay(
    engine,
    { width, height, texAspect: engine.flowData.texAspect, zoom },
    liveProps.showFlowLines,
    advanceMotion,
  );
}

function extractFlowFromImage(img: HTMLImageElement): FlowFieldResult | null {
  const offscreen = document.createElement('canvas');
  offscreen.width = STARRY_FLOW_WIDTH;
  offscreen.height = STARRY_FLOW_HEIGHT;
  const octx = offscreen.getContext('2d');
  if (!octx) {
    return null;
  }
  octx.drawImage(img, 0, 0, STARRY_FLOW_WIDTH, STARRY_FLOW_HEIGHT);
  const pixels = octx.getImageData(0, 0, STARRY_FLOW_WIDTH, STARRY_FLOW_HEIGHT).data;
  const texW = img.naturalWidth || 1280;
  const texH = img.naturalHeight || 1014;
  return computeStructureTensorField(
    pixels,
    STARRY_FLOW_WIDTH,
    STARRY_FLOW_HEIGHT,
    texW / Math.max(1, texH),
  );
}

function stopLoop(engine: BackdropEngine): void {
  if (engine.rafId !== null) {
    window.cancelAnimationFrame(engine.rafId);
    engine.rafId = null;
  }
  engine.lastFrameMs = null;
}

function canRunLoop(
  engine: BackdropEngine,
  livePropsRef: MutableRefObject<LiveBackdropProps>,
): boolean {
  return (
    !engine.disposed &&
    !engine.failed &&
    engine.ready &&
    !livePropsRef.current.paused
  );
}

function createLoopControls(
  engine: BackdropEngine,
  livePropsRef: MutableRefObject<LiveBackdropProps>,
): LoopControls {
  const tick = (nowMs: number) => {
    engine.rafId = null;
    if (!canRunLoop(engine, livePropsRef)) {
      engine.lastFrameMs = null;
      return;
    }
    const rawDt = engine.lastFrameMs === null ? 0.016 : (nowMs - engine.lastFrameMs) / 1000;
    const dtSec = Math.min(0.05, Math.max(0, rawDt));
    engine.lastFrameMs = nowMs;
    renderBackdropFrame(engine, livePropsRef.current, true, dtSec);
    engine.rafId = window.requestAnimationFrame(tick);
  };

  return {
    stop: () => stopLoop(engine),
    start: () => {
      if (!canRunLoop(engine, livePropsRef) || engine.rafId !== null) {
        return;
      }
      engine.lastFrameMs = null;
      engine.rafId = window.requestAnimationFrame(tick);
    },
    drawStatic: () => {
      renderBackdropFrame(engine, livePropsRef.current, false, 0);
    },
  };
}

function attachBackdropListeners(
  engine: BackdropEngine,
  livePropsRef: MutableRefObject<LiveBackdropProps>,
  controls: LoopControls,
  onContextLost: () => void,
): () => void {
  const handleResize = () => {
    if (engine.disposed) {
      return;
    }
    syncCanvasDimensions(engine.gl, engine.glCanvas, engine.brushCanvas, engine.brushCtx);
    if (engine.ready && livePropsRef.current.paused) {
      controls.drawStatic();
    }
  };

  const handlePointerMove = (event: PointerEvent) => {
    const { width, height } = getSafeViewportSize();
    engine.pointer.x = event.clientX / width;
    engine.pointer.y = event.clientY / height;
    engine.pointer.targetActive = 1.0;
  };

  const handlePointerLeave = () => {
    engine.pointer.targetActive = 0.0;
  };

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    onContextLost();
  };

  window.addEventListener('resize', handleResize);
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.addEventListener('pointerleave', handlePointerLeave);
  engine.glCanvas.addEventListener('webglcontextlost', handleContextLost);

  return () => {
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('pointermove', handlePointerMove);
    document.removeEventListener('pointerleave', handlePointerLeave);
    engine.glCanvas.removeEventListener('webglcontextlost', handleContextLost);
  };
}

function initializeEngineFromImage(
  engine: BackdropEngine,
  img: HTMLImageElement,
  livePropsRef: MutableRefObject<LiveBackdropProps>,
  controls: LoopControls,
  activateFallback: () => void,
  notifyReadyOnce: () => void,
): void {
  if (engine.disposed) {
    return;
  }
  const flowData = extractFlowFromImage(img);
  if (!flowData) {
    activateFallback();
    return;
  }
  const texW = img.naturalWidth || 1280;
  const texH = img.naturalHeight || 1014;
  const resources = initStarryWebGL(engine.gl, img, flowData, texW, texH);
  if (!resources) {
    activateFallback();
    return;
  }

  const { width } = getSafeViewportSize();
  engine.flowData = flowData;
  engine.resources = resources;
  engine.strokes = createImpastoStrokes(flowData, getAdaptiveStrokeCount(width));
  engine.streamlines = buildFlowStreamlines(flowData);
  engine.ready = true;

  controls.drawStatic();
  notifyReadyOnce();
  if (!livePropsRef.current.paused) {
    controls.start();
  }
}

function createReadyNotifier(
  onFlowReadyRef: MutableRefObject<(() => void) | undefined>,
): () => void {
  let readyNotified = false;
  return () => {
    if (readyNotified) {
      return;
    }
    readyNotified = true;
    onFlowReadyRef.current?.();
  };
}

function createBackdropEngine(
  gl: WebGLRenderingContext,
  glCanvas: HTMLCanvasElement,
  brushCanvas: HTMLCanvasElement,
  livePropsRef: MutableRefObject<LiveBackdropProps>,
): BackdropEngine {
  return {
    gl,
    glCanvas,
    brushCanvas,
    brushCtx: brushCanvas.getContext('2d'),
    resources: null,
    flowData: null,
    strokes: [],
    streamlines: [],
    pointer: { x: 0.5, y: 0.36, active: 0, targetActive: 0 },
    simTimeSec: 0,
    currentScrollDim: clamp01(livePropsRef.current.scrollDim),
    currentAlmondTint: clamp01(livePropsRef.current.almondTint),
    currentNightCafeTint: clamp01(livePropsRef.current.nightCafeTint),
    ready: false,
    failed: false,
    disposed: false,
    rafId: null,
    lastFrameMs: null,
  };
}

function createFallbackActivator(
  engine: BackdropEngine,
  controls: LoopControls,
  setWebglFailed: (failed: boolean) => void,
  notifyReadyOnce: () => void,
): () => void {
  return () => {
    if (engine.disposed) {
      return;
    }
    engine.failed = true;
    engine.ready = false;
    controls.stop();
    setWebglFailed(true);
    notifyReadyOnce();
  };
}

function cleanupStarryEngine(
  engine: BackdropEngine,
  img: HTMLImageElement,
  detachListeners: () => void,
  loopControlsRef: MutableRefObject<LoopControls | null>,
): void {
  engine.disposed = true;
  stopLoop(engine);
  img.onload = null;
  img.onerror = null;
  detachListeners();
  engine.resources?.dispose();
  engine.resources = null;
  loopControlsRef.current = null;
}

function mountStarryEngine(
  glCanvas: HTMLCanvasElement,
  brushCanvas: HTMLCanvasElement,
  livePropsRef: MutableRefObject<LiveBackdropProps>,
  onFlowReadyRef: MutableRefObject<(() => void) | undefined>,
  loopControlsRef: MutableRefObject<LoopControls | null>,
  setWebglFailed: (failed: boolean) => void,
): () => void {
  const notifyReadyOnce = createReadyNotifier(onFlowReadyRef);
  const gl = glCanvas.getContext('webgl', {
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
  });

  if (!gl) {
    setWebglFailed(true);
    notifyReadyOnce();
    return () => {};
  }

  const engine = createBackdropEngine(gl, glCanvas, brushCanvas, livePropsRef);
  const controls = createLoopControls(engine, livePropsRef);
  loopControlsRef.current = controls;

  const activateFallback = createFallbackActivator(
    engine,
    controls,
    setWebglFailed,
    notifyReadyOnce,
  );
  const detachListeners = attachBackdropListeners(
    engine,
    livePropsRef,
    controls,
    activateFallback,
  );
  syncCanvasDimensions(gl, glCanvas, brushCanvas, engine.brushCtx);

  const img = new Image();
  img.onload = () => {
    initializeEngineFromImage(
      engine,
      img,
      livePropsRef,
      controls,
      activateFallback,
      notifyReadyOnce,
    );
  };
  img.onerror = activateFallback;
  img.src = ROOM_IMAGES.starryNight;

  return () => cleanupStarryEngine(engine, img, detachListeners, loopControlsRef);
}

function syncLoopWithPausedProp(
  controls: LoopControls | null,
  paused: boolean,
): void {
  if (!controls) {
    return;
  }
  if (paused) {
    controls.stop();
    controls.drawStatic();
    return;
  }
  controls.start();
}

/**
 * Full-viewport fixed dual-layer Starry Night backdrop combining a WebGL 1
 * Structure Tensor streamline shader with an aligned Canvas 2D impasto layer.
 */
export function StarryBackdrop({
  scrollDim,
  almondTint,
  nightCafeTint,
  paused,
  showFlowLines,
  onFlowReady,
}: StarryBackdropProps) {
  const [webglFailed, setWebglFailed] = useState(false);

  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brushCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const livePropsRef = useRef<LiveBackdropProps>({
    scrollDim,
    almondTint,
    nightCafeTint,
    paused,
    showFlowLines,
  });
  livePropsRef.current = { scrollDim, almondTint, nightCafeTint, paused, showFlowLines };

  const onFlowReadyRef = useRef(onFlowReady);
  onFlowReadyRef.current = onFlowReady;

  const loopControlsRef = useRef<LoopControls | null>(null);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const brushCanvas = brushCanvasRef.current;
    if (!glCanvas || !brushCanvas) {
      return undefined;
    }
    return mountStarryEngine(
      glCanvas,
      brushCanvas,
      livePropsRef,
      onFlowReadyRef,
      loopControlsRef,
      setWebglFailed,
    );
  }, []);

  useEffect(() => {
    syncLoopWithPausedProp(loopControlsRef.current, paused);
  }, [paused, scrollDim, almondTint, nightCafeTint, showFlowLines]);

  const canvasDisplay = webglFailed ? 'none' : 'block';
  const fallbackDisplay = webglFailed ? 'block' : 'none';
  const veilColor =
    almondTint > 0.1
      ? 'var(--color-almond-tint, #1d4956)'
      : 'var(--color-midnight, #081020)';
  const fallbackDim = clamp01(scrollDim);
  const veilWeights = computeVeilWeights(almondTint, nightCafeTint);

  return (
    <div
      data-testid="starry-backdrop"
      data-paused={String(paused)}
      data-flow-lines={String(showFlowLines)}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'var(--color-midnight, #081020)',
      }}
    >
      <canvas
        id="starry-gl"
        ref={glCanvasRef}
        className="absolute inset-0 block h-full w-full"
        style={{ display: canvasDisplay }}
      />
      <img
        id="starry-fallback"
        src={ROOM_IMAGES.starryNight}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
        style={{ display: fallbackDisplay }}
      />
      {webglFailed && (
        <>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundColor: veilColor,
              opacity: fallbackDim * (1 - veilWeights.nightCafe),
            }}
          />
          <div
            data-testid="night-cafe-veil"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, var(--color-night-cafe-green, #17382a), var(--color-night-cafe-red, #4a1414))',
              opacity: fallbackDim * veilWeights.nightCafe,
            }}
          />
        </>
      )}
      <canvas
        id="brush-overlay"
        ref={brushCanvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
        style={{ display: canvasDisplay }}
      />
    </div>
  );
}
