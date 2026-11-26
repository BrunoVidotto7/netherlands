import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROOM_IMAGES } from '../../content/rooms';
import { STARRY_FLOW_HEIGHT, STARRY_FLOW_WIDTH } from '../../lib/starryFlowField';
import { StarryBackdrop } from '../StarryBackdrop';

interface MockImageRecord {
  onload: (() => void) | null;
  onerror: (() => void) | null;
  naturalWidth: number;
  naturalHeight: number;
  src: string;
}

const OriginalImage = globalThis.Image;
const OriginalGetContext = HTMLCanvasElement.prototype.getContext;
const OriginalRaf = window.requestAnimationFrame;
const OriginalCancelRaf = window.cancelAnimationFrame;
const OriginalInnerWidth = window.innerWidth;
const OriginalInnerHeight = window.innerHeight;
const OriginalDpr = window.devicePixelRatio;

function createMockWebGLContext(options: { compileOk?: boolean } = {}) {
  const { compileOk = true } = options;
  const textureToken = {};
  const shaderToken = {};
  const programToken = {};
  const bufferToken = {};

  return {
    VERTEX_SHADER: 0x8b31,
    FRAGMENT_SHADER: 0x8b30,
    COMPILE_STATUS: 0x8b81,
    LINK_STATUS: 0x8b82,
    ARRAY_BUFFER: 0x8892,
    STATIC_DRAW: 0x88e4,
    FLOAT: 0x1406,
    TEXTURE0: 0x84c0,
    TEXTURE1: 0x84c1,
    TEXTURE_2D: 0x0de1,
    TEXTURE_WRAP_S: 0x2802,
    TEXTURE_WRAP_T: 0x2803,
    TEXTURE_MIN_FILTER: 0x2801,
    TEXTURE_MAG_FILTER: 0x2800,
    CLAMP_TO_EDGE: 0x812f,
    LINEAR: 0x2601,
    RGBA: 0x1908,
    UNSIGNED_BYTE: 0x1401,
    UNPACK_FLIP_Y_WEBGL: 0x9240,
    TRIANGLE_STRIP: 0x0005,
    createShader: vi.fn(() => shaderToken),
    shaderSource: vi.fn(),
    compileShader: vi.fn(),
    getShaderParameter: vi.fn(() => compileOk),
    getShaderInfoLog: vi.fn(() => (compileOk ? '' : 'compile failed')),
    deleteShader: vi.fn(),
    createProgram: vi.fn(() => programToken),
    attachShader: vi.fn(),
    linkProgram: vi.fn(),
    getProgramParameter: vi.fn(() => true),
    getProgramInfoLog: vi.fn(() => ''),
    deleteProgram: vi.fn(),
    useProgram: vi.fn(),
    createBuffer: vi.fn(() => bufferToken),
    bindBuffer: vi.fn(),
    bufferData: vi.fn(),
    deleteBuffer: vi.fn(),
    getAttribLocation: vi.fn(() => 0),
    enableVertexAttribArray: vi.fn(),
    vertexAttribPointer: vi.fn(),
    getUniformLocation: vi.fn((_prog: unknown, name: string) => ({ name })),
    createTexture: vi.fn(() => textureToken),
    activeTexture: vi.fn(),
    bindTexture: vi.fn(),
    texParameteri: vi.fn(),
    pixelStorei: vi.fn(),
    texImage2D: vi.fn(),
    deleteTexture: vi.fn(),
    viewport: vi.fn(),
    uniform1i: vi.fn(),
    uniform1f: vi.fn(),
    uniform2f: vi.fn(),
    drawArrays: vi.fn(),
  };
}

function createMock2DContext(width = STARRY_FLOW_WIDTH, height = STARRY_FLOW_HEIGHT) {
  const pixelBytes = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = (y * width + x) * 4;
      const val = Math.round(128 + 70 * Math.sin(x * 0.25 + y * 0.18));
      pixelBytes[idx] = val;
      pixelBytes[idx + 1] = val;
      pixelBytes[idx + 2] = 210;
      pixelBytes[idx + 3] = 255;
    }
  }

  return {
    strokeStyle: '',
    fillStyle: '',
    globalAlpha: 1,
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    lineDashOffset: 0,
    drawImage: vi.fn(),
    getImageData: vi.fn(() => ({ data: pixelBytes, width, height })),
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    setLineDash: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
  };
}

function installMockImage(autoOutcome: 'load' | 'error' = 'load') {
  const instances: MockImageRecord[] = [];

  class MockImage implements MockImageRecord {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    naturalWidth = 1280;
    naturalHeight = 1014;
    private _src = '';

    constructor() {
      instances.push(this);
    }

    get src() {
      return this._src;
    }

    set src(value: string) {
      this._src = value;
      queueMicrotask(() => {
        if (autoOutcome === 'load') {
          this.onload?.();
        } else {
          this.onerror?.();
        }
      });
    }
  }

  globalThis.Image = MockImage as unknown as typeof Image;
  return instances;
}

function setViewport(width: number, height: number, dpr = 1) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: height });
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: dpr });
}

beforeEach(() => {
  setViewport(1280, 800, 1);
});

afterEach(() => {
  cleanup();
  globalThis.Image = OriginalImage;
  HTMLCanvasElement.prototype.getContext = OriginalGetContext;
  window.requestAnimationFrame = OriginalRaf;
  window.cancelAnimationFrame = OriginalCancelRaf;
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: OriginalInnerWidth });
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: OriginalInnerHeight });
  Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: OriginalDpr });
  vi.restoreAllMocks();
});

describe('StarryBackdrop', () => {
  it('falls back gracefully to the static Starry Night image when WebGL is unavailable and still calls onFlowReady', () => {
    const onFlowReady = vi.fn();
    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation((contextId: string) => {
      if (contextId === 'webgl' || contextId === 'experimental-webgl') {
        return null;
      }
      return createMock2DContext();
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    const { container } = render(
      <StarryBackdrop
        scrollDim={0}
        almondTint={0}
        nightCafeTint={0}
        paused={false}
        showFlowLines={false}
        onFlowReady={onFlowReady}
      />,
    );

    const backdrop = screen.getByTestId('starry-backdrop');
    expect(backdrop).toHaveAttribute('data-paused', 'false');
    expect(backdrop).toHaveAttribute('data-flow-lines', 'false');

    const fallbackImg = container.querySelector('#starry-fallback') as HTMLImageElement | null;
    expect(fallbackImg).not.toBeNull();
    expect(fallbackImg?.getAttribute('src')).toBe(ROOM_IMAGES.starryNight);
    expect(fallbackImg?.style.display).toBe('block');

    const glCanvas = container.querySelector('#starry-gl') as HTMLCanvasElement | null;
    expect(glCanvas?.style.display).toBe('none');
    expect(onFlowReady).toHaveBeenCalledTimes(1);
  });

  it('reflects data-paused/data-flow-lines, renders golden flow lines, pauses rAF, and cleans up on unmount', async () => {
    const mockGl = createMockWebGLContext();
    const mock2d = createMock2DContext();
    const onFlowReady = vi.fn();
    installMockImage('load');

    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation((contextId: string) => {
      if (contextId === 'webgl' || contextId === 'experimental-webgl') {
        return mockGl;
      }
      if (contextId === '2d') {
        return mock2d;
      }
      return null;
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    let nextRafId = 1;
    const rafCallbacks = new Map<number, FrameRequestCallback>();
    const requestRafSpy = vi.fn((cb: FrameRequestCallback) => {
      const id = nextRafId;
      nextRafId += 1;
      rafCallbacks.set(id, cb);
      return id;
    });
    const cancelRafSpy = vi.fn((id: number) => {
      rafCallbacks.delete(id);
    });
    window.requestAnimationFrame = requestRafSpy;
    window.cancelAnimationFrame = cancelRafSpy;

    const { container, rerender, unmount } = render(
      <StarryBackdrop
        scrollDim={0}
        almondTint={0}
        nightCafeTint={0}
        paused={false}
        showFlowLines={true}
        onFlowReady={onFlowReady}
      />,
    );

    const backdrop = screen.getByTestId('starry-backdrop');
    expect(backdrop).toHaveAttribute('data-paused', 'false');
    expect(backdrop).toHaveAttribute('data-flow-lines', 'true');
    expect(container.querySelector('#brush-overlay')).toBeInTheDocument();

    await act(async () => {
      await Promise.resolve();
    });

    expect(onFlowReady).toHaveBeenCalledTimes(1);
    expect(mockGl.texImage2D).toHaveBeenCalledTimes(2);
    expect(requestRafSpy).toHaveBeenCalled();

    const pendingEntries = Array.from(rafCallbacks.entries());
    expect(pendingEntries.length).toBeGreaterThan(0);
    act(() => {
      const [id, cb] = pendingEntries[0];
      rafCallbacks.delete(id);
      cb(1016);
    });
    expect(mockGl.drawArrays).toHaveBeenCalled();
    expect(mock2d.arc).toHaveBeenCalled();
    expect(mockGl.uniform1f).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'uAlmondTint' }),
      expect.any(Number),
    );
    expect(mockGl.uniform1f).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'uNightCafeTint' }),
      expect.any(Number),
    );

    // Pause motion -> cancels pending animation frame
    rerender(
      <StarryBackdrop
        scrollDim={0.54}
        almondTint={0.85}
        nightCafeTint={0}
        paused={true}
        showFlowLines={true}
        onFlowReady={onFlowReady}
      />,
    );

    expect(backdrop).toHaveAttribute('data-paused', 'true');
    expect(cancelRafSpy).toHaveBeenCalled();
    const rafCallsWhilePaused = requestRafSpy.mock.calls.length;

    // Resume and verify rAF resumes, then unmount cleans up rAF and GL resources
    rerender(
      <StarryBackdrop
        scrollDim={0.54}
        almondTint={0.85}
        nightCafeTint={0}
        paused={false}
        showFlowLines={false}
        onFlowReady={onFlowReady}
      />,
    );
    expect(backdrop).toHaveAttribute('data-flow-lines', 'false');
    expect(requestRafSpy.mock.calls.length).toBeGreaterThan(rafCallsWhilePaused);

    const cancelCallsBeforeUnmount = cancelRafSpy.mock.calls.length;
    unmount();
    expect(cancelRafSpy.mock.calls.length).toBeGreaterThan(cancelCallsBeforeUnmount);
    expect(mockGl.deleteTexture).toHaveBeenCalledTimes(2);
    expect(mockGl.deleteBuffer).toHaveBeenCalledTimes(1);
    expect(mockGl.deleteProgram).toHaveBeenCalledTimes(1);
  });

  it('caps DPR at 2, scales mobile strokes to 280, guards 0x0 viewports, and keeps rAF stopped when paused', async () => {
    setViewport(375, 812, 3);
    const mockGl = createMockWebGLContext();
    const mock2d = createMock2DContext();
    const onFlowReady = vi.fn();
    installMockImage('load');

    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation((contextId: string) => {
      if (contextId === 'webgl') {
        return mockGl;
      }
      if (contextId === '2d') {
        return mock2d;
      }
      return null;
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    const requestRafSpy = vi.fn(() => 99);
    window.requestAnimationFrame = requestRafSpy;

    const { container } = render(
      <StarryBackdrop
        scrollDim={0.2}
        almondTint={0}
        nightCafeTint={0}
        paused={true}
        showFlowLines={false}
        onFlowReady={onFlowReady}
      />,
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(requestRafSpy).not.toHaveBeenCalled();
    const glCanvas = container.querySelector('#starry-gl') as HTMLCanvasElement;
    expect(glCanvas.width).toBe(750);
    expect(glCanvas.height).toBe(1624);
    expect(mock2d.stroke.mock.calls.length).toBeLessThanOrEqual(280);

    // Trigger 0x0 resize while paused and confirm finite viewport dimensions
    setViewport(0, 0, 1);
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(mockGl.viewport).toHaveBeenLastCalledWith(0, 0, 1, 1);
  });

  it('redraws the paused sky with the new Night Café tint applied directly, without easing', async () => {
    const mockGl = createMockWebGLContext();
    installMockImage('load');
    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation((contextId: string) => {
      if (contextId === 'webgl' || contextId === 'experimental-webgl') {
        return mockGl;
      }
      return createMock2DContext();
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    window.requestAnimationFrame = vi.fn(() => 1);

    const props = { scrollDim: 0.54, almondTint: 0, paused: true, showFlowLines: false };
    const { rerender } = render(<StarryBackdrop {...props} nightCafeTint={0} />);
    await act(async () => {
      await Promise.resolve();
    });
    const drawsBefore = mockGl.drawArrays.mock.calls.length;

    rerender(<StarryBackdrop {...props} nightCafeTint={0.8} />);

    expect(mockGl.drawArrays.mock.calls.length).toBeGreaterThan(drawsBefore);
    const tintCalls = mockGl.uniform1f.mock.calls.filter(
      ([location]) => (location as { name: string }).name === 'uNightCafeTint',
    );
    expect(tintCalls.at(-1)?.[1]).toBe(0.8);
  });

  it('layers a red-to-green Night Café veil over the fallback image in proportion to the tint', () => {
    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation((contextId: string) => {
      if (contextId === 'webgl' || contextId === 'experimental-webgl') {
        return null;
      }
      return createMock2DContext();
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    const props = { scrollDim: 0.54, almondTint: 0, paused: false, showFlowLines: false };
    const { rerender } = render(<StarryBackdrop {...props} nightCafeTint={0.8} />);

    const cafeVeil = screen.getByTestId('night-cafe-veil');
    const baseVeil = screen.getByTestId('fallback-base-veil');
    expect(Number(cafeVeil.style.opacity)).toBeCloseTo(0.54 * 0.8);
    expect(Number(baseVeil.style.opacity)).toBeCloseTo(0.54 * 0.2);
    expect(cafeVeil.style.background).toContain('--color-night-cafe-green');
    expect(cafeVeil.style.background).toContain('--color-night-cafe-red');

    rerender(<StarryBackdrop {...props} nightCafeTint={0} />);
    const idleVeil = screen.queryByTestId('night-cafe-veil');
    expect(idleVeil === null || Number(idleVeil.style.opacity) === 0).toBe(true);
    expect(Number(screen.getByTestId('fallback-base-veil').style.opacity)).toBeCloseTo(0.54);
  });

  it('falls back cleanly on shader compile error, image load error, or webglcontextlost', async () => {
    const mockGl = createMockWebGLContext({ compileOk: false });
    const onFlowReady = vi.fn();
    installMockImage('load');

    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation((contextId: string) => {
      if (contextId === 'webgl') {
        return mockGl;
      }
      return createMock2DContext();
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    const { container, unmount } = render(
      <StarryBackdrop
        scrollDim={0}
        almondTint={0}
        nightCafeTint={0}
        paused={true}
        showFlowLines={false}
        onFlowReady={onFlowReady}
      />,
    );

    await act(async () => {
      await Promise.resolve();
    });

    let fallbackImg = container.querySelector('#starry-fallback') as HTMLImageElement | null;
    expect(fallbackImg?.style.display).toBe('block');
    expect(mockGl.deleteShader).toHaveBeenCalled();
    expect(onFlowReady).toHaveBeenCalledTimes(1);
    unmount();

    // Test webglcontextlost fallback path
    const healthyGl = createMockWebGLContext({ compileOk: true });
    const onFlowReadyLost = vi.fn();
    installMockImage('load');
    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation((contextId: string) => {
      if (contextId === 'webgl') {
        return healthyGl;
      }
      return createMock2DContext();
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    const lostRender = render(
      <StarryBackdrop
        scrollDim={0}
        almondTint={0}
        nightCafeTint={0}
        paused={false}
        showFlowLines={false}
        onFlowReady={onFlowReadyLost}
      />,
    );

    await act(async () => {
      await Promise.resolve();
    });

    const glCanvas = lostRender.container.querySelector('#starry-gl') as HTMLCanvasElement;
    const lostEvent = new Event('webglcontextlost', { cancelable: true });
    act(() => {
      glCanvas.dispatchEvent(lostEvent);
    });
    expect(lostEvent.defaultPrevented).toBe(true);
    fallbackImg = lostRender.container.querySelector('#starry-fallback') as HTMLImageElement | null;
    expect(fallbackImg?.style.display).toBe('block');
    lostRender.unmount();

    // Test image load error path
    const errOnFlowReady = vi.fn();
    installMockImage('error');
    const errRender = render(
      <StarryBackdrop
        scrollDim={0}
        almondTint={0}
        nightCafeTint={0}
        paused={true}
        showFlowLines={false}
        onFlowReady={errOnFlowReady}
      />,
    );

    await act(async () => {
      await Promise.resolve();
    });
    fallbackImg = errRender.container.querySelector('#starry-fallback') as HTMLImageElement | null;
    expect(fallbackImg?.style.display).toBe('block');
    expect(errOnFlowReady).toHaveBeenCalledTimes(1);
  });

  it('does not start rAF before image loads and never restarts rAF when props change after fallback', async () => {
    const healthyGl = createMockWebGLContext({ compileOk: true });
    const mock2d = createMock2DContext();
    const onFlowReady = vi.fn();

    let manualImg: MockImageRecord | null = null;
    class ManualMockImage implements MockImageRecord {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      naturalWidth = 1280;
      naturalHeight = 1014;
      src = '';
      constructor() {
        manualImg = this;
      }
    }
    globalThis.Image = ManualMockImage as unknown as typeof Image;

    HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation((contextId: string) => {
      if (contextId === 'webgl') {
        return healthyGl;
      }
      if (contextId === '2d') {
        return mock2d;
      }
      return null;
    }) as unknown as typeof HTMLCanvasElement.prototype.getContext;

    let nextRafId = 1;
    const requestRafSpy = vi.fn(() => {
      const id = nextRafId;
      nextRafId += 1;
      return id;
    });
    const cancelRafSpy = vi.fn();
    window.requestAnimationFrame = requestRafSpy;
    window.cancelAnimationFrame = cancelRafSpy;

    const { container, rerender } = render(
      <StarryBackdrop
        scrollDim={0}
        almondTint={0}
        nightCafeTint={0}
        paused={false}
        showFlowLines={false}
        onFlowReady={onFlowReady}
      />,
    );

    // Before image loads, rAF must not start prematurely
    expect(requestRafSpy).not.toHaveBeenCalled();

    // Even a prop change before image loads must not start rAF
    rerender(
      <StarryBackdrop
        scrollDim={0.1}
        almondTint={0}
        nightCafeTint={0}
        paused={false}
        showFlowLines={true}
        onFlowReady={onFlowReady}
      />,
    );
    expect(requestRafSpy).not.toHaveBeenCalled();

    // Finish loading image -> rAF starts once
    act(() => {
      manualImg?.onload?.();
    });
    expect(onFlowReady).toHaveBeenCalledTimes(1);
    expect(requestRafSpy).toHaveBeenCalledTimes(1);

    // Trigger WebGL context loss fallback
    const glCanvas = container.querySelector('#starry-gl') as HTMLCanvasElement;
    act(() => {
      glCanvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    });
    expect(cancelRafSpy).toHaveBeenCalled();
    const callsAtFallback = requestRafSpy.mock.calls.length;

    // Updating scrollDim / almondTint / showFlowLines while paused=false must NOT restart rAF
    rerender(
      <StarryBackdrop
        scrollDim={0.54}
        almondTint={0.85}
        nightCafeTint={0}
        paused={false}
        showFlowLines={false}
        onFlowReady={onFlowReady}
      />,
    );
    rerender(
      <StarryBackdrop
        scrollDim={0.62}
        almondTint={0}
        nightCafeTint={0}
        paused={false}
        showFlowLines={true}
        onFlowReady={onFlowReady}
      />,
    );
    expect(requestRafSpy.mock.calls.length).toBe(callsAtFallback);
  });
});
