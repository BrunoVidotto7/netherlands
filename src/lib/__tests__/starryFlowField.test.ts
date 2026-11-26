import { describe, expect, it } from 'vitest';
import {
  STARRY_FLOW_HEIGHT,
  STARRY_FLOW_WIDTH,
  STARRY_SUAVE_PRESET,
  STARRY_VORTICES,
  computeGuideVector,
  computeStructureTensorField,
  imageUVToScreen,
  screenToImageUV,
} from '../starryFlowField';

describe('starryFlowField', () => {
  it('exports the approved Suave motion preset, dimensions, and 9 Starry Night vortices', () => {
    expect(STARRY_FLOW_WIDTH).toBe(256);
    expect(STARRY_FLOW_HEIGHT).toBe(203);
    expect(STARRY_SUAVE_PRESET).toEqual({ cycle: 6.2, amp: 0.062, particleSpeed: 0.0005 });
    expect(STARRY_VORTICES).toHaveLength(9);
  });

  it('produces unit-length vectors aligned with guide direction and masks village below y=0.73', () => {
    const w = 64;
    const h = 50;
    const pixels = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        const val = Math.round(128 + 80 * Math.sin(x * 0.4 + y * 0.2));
        pixels[idx] = val;
        pixels[idx + 1] = val;
        pixels[idx + 2] = 200;
        pixels[idx + 3] = 255;
      }
    }

    const result = computeStructureTensorField(pixels, w, h, 1.26);
    expect(result.rgba).toHaveLength(w * h * 4);
    expect(result.texAspect).toBeCloseTo(1.26, 4);

    const skyIdx = Math.floor(h * 0.35) * w + Math.floor(w * 0.47);
    expect(Math.hypot(result.flowX[skyIdx], result.flowY[skyIdx])).toBeCloseTo(1, 3);

    const [gx, gy] = computeGuideVector(0.47, 0.35, 1.26);
    expect(result.flowX[skyIdx] * gx + result.flowY[skyIdx] * gy).toBeGreaterThanOrEqual(0);
    expect(result.rgba[skyIdx * 4 + 3]).toBe(255);

    const villageIdx = Math.floor(h * 0.9) * w + Math.floor(w * 0.5);
    expect(result.weight[villageIdx]).toBe(0);
  });

  it('round-trips screen/image UVs cleanly across desktop & portrait viewports and avoids NaN on 0x0 viewports', () => {
    const [u, v] = screenToImageUV(360, 240, 1440, 900, 1.26, 1.04);
    const [sx, sy] = imageUVToScreen(u, v, 1440, 900, 1.26, 1.04);
    expect(sx).toBeCloseTo(360, 4);
    expect(sy).toBeCloseTo(240, 4);

    const [pu, pv] = screenToImageUV(180, 400, 375, 812, 1.26, 1.02);
    const [psx, psy] = imageUVToScreen(pu, pv, 375, 812, 1.26, 1.02);
    expect(psx).toBeCloseTo(180, 4);
    expect(psy).toBeCloseTo(400, 4);

    const zeroUV = screenToImageUV(0, 0, 0, 0, 0, 0);
    expect(Number.isFinite(zeroUV[0])).toBe(true);
    expect(Number.isFinite(zeroUV[1])).toBe(true);

    const zeroScreen = imageUVToScreen(0.5, 0.5, 0, 0, 0, 0);
    expect(Number.isFinite(zeroScreen[0])).toBe(true);
    expect(Number.isFinite(zeroScreen[1])).toBe(true);
  });
});
