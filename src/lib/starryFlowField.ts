export const STARRY_FLOW_WIDTH = 256;
export const STARRY_FLOW_HEIGHT = 203;

export const STARRY_SUAVE_PRESET = {
  cycle: 6.2,
  amp: 0.062,
  particleSpeed: 0.0005,
} as const;

export interface StarryVortex {
  readonly cx: number;
  readonly cy: number;
  readonly sigma: number;
  readonly strength: number;
}

export const STARRY_VORTICES: readonly StarryVortex[] = [
  { cx: 0.47, cy: 0.36, sigma: 0.145, strength: 1.25 },
  { cx: 0.61, cy: 0.44, sigma: 0.095, strength: -1.35 },
  { cx: 0.29, cy: 0.37, sigma: 0.095, strength: 0.95 },
  { cx: 0.86, cy: 0.17, sigma: 0.11, strength: 1.05 },
  { cx: 0.34, cy: 0.56, sigma: 0.075, strength: -0.95 },
  { cx: 0.25, cy: 0.2, sigma: 0.062, strength: 0.85 },
  { cx: 0.41, cy: 0.14, sigma: 0.062, strength: -0.85 },
  { cx: 0.59, cy: 0.16, sigma: 0.062, strength: 0.85 },
  { cx: 0.7, cy: 0.31, sigma: 0.062, strength: -0.85 },
];

export interface FlowFieldResult {
  readonly rgba: Uint8Array;
  readonly flowX: Float32Array;
  readonly flowY: Float32Array;
  readonly weight: Float32Array;
  readonly pixels: Uint8ClampedArray;
  readonly texAspect: number;
}

/** Smooth Hermite interpolation supporting both ascending and descending edges. */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const span = edge1 - edge0;
  if (span === 0) {
    return x >= edge1 ? 1 : 0;
  }
  const t = Math.max(0, Math.min(1, (x - edge0) / span));
  return t * t * (3 - 2 * t);
}

function sanitizePositive(value: number, fallback: number, min = 0.0001): number {
  if (!Number.isFinite(value) || value <= min) {
    return fallback;
  }
  return value;
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

/**
 * Computes the analytical Starry Night vortex + S-curve sky guide vector used
 * to disambiguate Structure Tensor eigenvector orientation across whorls.
 */
export function computeGuideVector(u: number, v: number, texAspect: number): [number, number] {
  const safeAspect = sanitizePositive(texAspect, 1);
  let gx = 0;
  let gy = 0;

  for (let i = 0; i < STARRY_VORTICES.length; i += 1) {
    const { cx, cy, sigma, strength } = STARRY_VORTICES[i];
    const dx = (u - cx) * safeAspect;
    const dy = v - cy;
    const r = Math.hypot(dx, dy);
    if (r > 0.0001) {
      const env = smoothstep(0, sigma * 0.3, r) * Math.exp(-(r * r) / (2 * sigma * sigma));
      gx += (-dy / r / safeAspect) * strength * env;
      gy += (dx / r) * strength * env;
    }
  }

  // S-curve sky stream connecting the whorls
  const streamBand = Math.exp(-Math.pow((v - 0.35) / 0.18, 2));
  gx += 0.55 * streamBand;
  gy += 0.14 * Math.sin(u * 10.0) * streamBand;
  return [gx, gy];
}

function blurRow(
  src: Float32Array,
  dst: Float32Array,
  rowOffset: number,
  width: number,
  radius: number,
): void {
  for (let x = 0; x < width; x += 1) {
    let sum = 0;
    let count = 0;
    const x0 = Math.max(0, x - radius);
    const x1 = Math.min(width - 1, x + radius);
    for (let k = x0; k <= x1; k += 1) {
      sum += src[rowOffset + k];
      count += 1;
    }
    dst[rowOffset + x] = sum / count;
  }
}

function blurColumn(
  src: Float32Array,
  dst: Float32Array,
  x: number,
  width: number,
  height: number,
  radius: number,
): void {
  for (let y = 0; y < height; y += 1) {
    let sum = 0;
    let count = 0;
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(height - 1, y + radius);
    for (let k = y0; k <= y1; k += 1) {
      sum += src[k * width + x];
      count += 1;
    }
    dst[y * width + x] = sum / count;
  }
}

function boxBlur2D(src: Float32Array, width: number, height: number, radius: number): Float32Array {
  const tmp = new Float32Array(width * height);
  const dst = new Float32Array(width * height);

  for (let y = 0; y < height; y += 1) {
    blurRow(src, tmp, y * width, width, radius);
  }
  for (let x = 0; x < width; x += 1) {
    blurColumn(tmp, dst, x, width, height, radius);
  }
  return dst;
}

function extractLuminance(pixels: Uint8ClampedArray, pixelCount: number): Float32Array {
  const luma = new Float32Array(pixelCount);
  for (let i = 0; i < pixelCount; i += 1) {
    const idx = i * 4;
    luma[i] = (0.299 * pixels[idx] + 0.587 * pixels[idx + 1] + 0.114 * pixels[idx + 2]) / 255.0;
  }
  return luma;
}

function computeSobelTensors(
  luma: Float32Array,
  width: number,
  height: number,
): { sxx: Float32Array; syy: Float32Array; sxy: Float32Array } {
  const count = width * height;
  const sxx = new Float32Array(count);
  const syy = new Float32Array(count);
  const sxy = new Float32Array(count);

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const top = (y - 1) * width;
      const mid = y * width;
      const bot = (y + 1) * width;

      const tl = luma[top + x - 1];
      const tc = luma[top + x];
      const tr = luma[top + x + 1];
      const ml = luma[mid + x - 1];
      const mr = luma[mid + x + 1];
      const bl = luma[bot + x - 1];
      const bc = luma[bot + x];
      const br = luma[bot + x + 1];

      const ix = tr + 2 * mr + br - (tl + 2 * ml + bl);
      const iy = bl + 2 * bc + br - (tl + 2 * tc + tr);
      const idx = mid + x;
      sxx[idx] = ix * ix;
      syy[idx] = iy * iy;
      sxy[idx] = ix * iy;
    }
  }

  return { sxx, syy, sxy };
}

function blendMinorEigenvectorWithGuide(
  bxxVal: number,
  byyVal: number,
  bxyVal: number,
  u: number,
  v: number,
  texAspect: number,
): [number, number] {
  // Minor eigenvector: tangent along painted brushstroke
  const theta = 0.5 * Math.atan2(2 * bxyVal, bxxVal - byyVal) + Math.PI * 0.5;
  let tx = Math.cos(theta);
  let ty = Math.sin(theta);

  const [gx, gy] = computeGuideVector(u, v, texAspect);
  const gLen = Math.hypot(gx, gy);
  const gnx = gLen > 0.0001 ? gx / gLen : 1;
  const gny = gLen > 0.0001 ? gy / gLen : 0;

  if (tx * gnx + ty * gny < 0) {
    tx = -tx;
    ty = -ty;
  }

  // Blend 78% real brushstroke orientation + 22% smooth circular guide
  const bx = tx * 0.78 + gnx * 0.22;
  const by = ty * 0.78 + gny * 0.22;
  const bLen = Math.hypot(bx, by) || 1;
  return [bx / bLen, by / bLen];
}

function computeSkyWeight(u: number, skyMask: number, lumaVal: number): number {
  // Protect foreground dark cypress tree on left
  const cypressBand = smoothstep(0.27, 0.2, u) * smoothstep(0.04, 0.09, u);
  const cypressDark = smoothstep(0.22, 0.1, lumaVal);
  const cypressProtect = 1.0 - 0.88 * cypressBand * cypressDark;
  return skyMask * cypressProtect;
}

function packNormalizedFlowField(
  txSmooth: Float32Array,
  tySmooth: Float32Array,
  weight: Float32Array,
): { rgba: Uint8Array; flowX: Float32Array; flowY: Float32Array } {
  const count = weight.length;
  const rgba = new Uint8Array(count * 4);
  const flowX = new Float32Array(count);
  const flowY = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const rawX = txSmooth[i];
    const rawY = tySmooth[i];
    const len = Math.hypot(rawX, rawY) || 1;
    const fx = rawX / len;
    const fy = rawY / len;
    flowX[i] = fx;
    flowY[i] = fy;

    const p = i * 4;
    rgba[p] = clampByte((fx * 0.5 + 0.5) * 255);
    rgba[p + 1] = clampByte((fy * 0.5 + 0.5) * 255);
    rgba[p + 2] = clampByte(weight[i] * 255);
    rgba[p + 3] = 255;
  }

  return { rgba, flowX, flowY };
}

/**
 * Extracts a Structure Tensor orientation field and sky/cypress weight mask
 * directly from RGBA painting pixels for WebGL advection and Canvas 2D strokes.
 */
export function computeStructureTensorField(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  texAspect: number,
): FlowFieldResult {
  const safeAspect = sanitizePositive(texAspect, 1);
  if (width <= 0 || height <= 0) {
    return {
      rgba: new Uint8Array(0),
      flowX: new Float32Array(0),
      flowY: new Float32Array(0),
      weight: new Float32Array(0),
      pixels,
      texAspect: safeAspect,
    };
  }

  const count = width * height;
  const luma = extractLuminance(pixels, count);
  const { sxx, syy, sxy } = computeSobelTensors(luma, width, height);

  const bxx = boxBlur2D(boxBlur2D(sxx, width, height, 4), width, height, 4);
  const byy = boxBlur2D(boxBlur2D(syy, width, height, 4), width, height, 4);
  const bxy = boxBlur2D(boxBlur2D(sxy, width, height, 4), width, height, 4);

  const txRaw = new Float32Array(count);
  const tyRaw = new Float32Array(count);
  const weight = new Float32Array(count);

  for (let y = 0; y < height; y += 1) {
    const v = height > 1 ? y / (height - 1) : 0;
    const skyMask = smoothstep(0.73, 0.54, v);
    for (let x = 0; x < width; x += 1) {
      const u = width > 1 ? x / (width - 1) : 0;
      const idx = y * width + x;
      const [bx, by] = blendMinorEigenvectorWithGuide(
        bxx[idx],
        byy[idx],
        bxy[idx],
        u,
        v,
        safeAspect,
      );
      txRaw[idx] = bx;
      tyRaw[idx] = by;
      weight[idx] = computeSkyWeight(u, skyMask, luma[idx]);
    }
  }

  const txSmooth = boxBlur2D(txRaw, width, height, 2);
  const tySmooth = boxBlur2D(tyRaw, width, height, 2);
  const { rgba, flowX, flowY } = packNormalizedFlowField(txSmooth, tySmooth, weight);

  return { rgba, flowX, flowY, weight, pixels, texAspect: safeAspect };
}

function getSafeProjectionParams(
  screenW: number,
  screenH: number,
  texAspect: number,
  zoom: number,
) {
  const safeW = Math.max(1, Number.isFinite(screenW) ? screenW : 1);
  const safeH = Math.max(1, Number.isFinite(screenH) ? screenH : 1);
  const safeTexAspect = sanitizePositive(texAspect, 1);
  const safeZoom = sanitizePositive(Math.abs(zoom), 1);
  const screenAspect = Math.max(0.0001, safeW / safeH);
  return { safeW, safeH, safeTexAspect, safeZoom, screenAspect };
}

/** Projects viewport coordinates `(sx, sy)` into cover-fitted image UV space `[0, 1]^2`. */
export function screenToImageUV(
  sx: number,
  sy: number,
  screenW: number,
  screenH: number,
  texAspect: number,
  zoom: number,
): [number, number] {
  const { safeW, safeH, safeTexAspect, safeZoom, screenAspect } = getSafeProjectionParams(
    screenW,
    screenH,
    texAspect,
    zoom,
  );
  let u = (sx / safeW - 0.5) / safeZoom + 0.5;
  let v = (sy / safeH - 0.5) / safeZoom + 0.5;

  if (screenAspect > safeTexAspect) {
    const scale = safeTexAspect / screenAspect;
    v = (v - 0.5) * scale + 0.5;
  } else {
    const scale = screenAspect / safeTexAspect;
    u = (u - 0.5) * scale + 0.5;
  }
  return [u, v];
}

/** Inverse-projects cover-fitted image UV `(u, v)` back to viewport pixels `(sx, sy)`. */
export function imageUVToScreen(
  u: number,
  v: number,
  screenW: number,
  screenH: number,
  texAspect: number,
  zoom: number,
): [number, number] {
  const { safeW, safeH, safeTexAspect, safeZoom, screenAspect } = getSafeProjectionParams(
    screenW,
    screenH,
    texAspect,
    zoom,
  );
  let tx = u;
  let ty = v;

  if (screenAspect > safeTexAspect) {
    const scale = screenAspect / safeTexAspect;
    ty = (ty - 0.5) * scale + 0.5;
  } else {
    const scale = safeTexAspect / screenAspect;
    tx = (tx - 0.5) * scale + 0.5;
  }
  return [((tx - 0.5) * safeZoom + 0.5) * safeW, ((ty - 0.5) * safeZoom + 0.5) * safeH];
}

/** Samples `[flowX, flowY, weight]` at normalized image coordinates `(u, v)`. */
export function sampleFlowField(
  flowData: FlowFieldResult,
  u: number,
  v: number,
  width = STARRY_FLOW_WIDTH,
  height = STARRY_FLOW_HEIGHT,
): [number, number, number] {
  if (flowData.flowX.length === 0 || width <= 0 || height <= 0) {
    return [0, 0, 0];
  }
  const fx = Math.max(0, Math.min(width - 1, Math.round(u * (width - 1))));
  const fy = Math.max(0, Math.min(height - 1, Math.round(v * (height - 1))));
  const idx = fy * width + fx;
  return [flowData.flowX[idx], flowData.flowY[idx], flowData.weight[idx]];
}

/** Samples gently brightened oil-impasto RGB color at normalized image coordinates `(u, v)`. */
export function sampleImpastoColor(
  flowData: FlowFieldResult,
  u: number,
  v: number,
  width = STARRY_FLOW_WIDTH,
  height = STARRY_FLOW_HEIGHT,
): string {
  if (flowData.pixels.length === 0 || width <= 0 || height <= 0) {
    return 'rgb(240,194,89)';
  }
  const fx = Math.max(0, Math.min(width - 1, Math.round(u * (width - 1))));
  const fy = Math.max(0, Math.min(height - 1, Math.round(v * (height - 1))));
  const p = (fy * width + fx) * 4;
  const r = Math.min(255, flowData.pixels[p] + 18);
  const g = Math.min(255, flowData.pixels[p + 1] + 18);
  const b = Math.min(255, flowData.pixels[p + 2] + 14);
  return `rgb(${r},${g},${b})`;
}
