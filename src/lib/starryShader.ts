import { clampUnit } from './clampUnit';
import { STARRY_FLOW_HEIGHT, STARRY_FLOW_WIDTH, type FlowFieldResult } from './starryFlowField';

export const STARRY_VERT_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

export const STARRY_FRAG_SRC = `
  precision highp float;

  uniform sampler2D uTex;
  uniform sampler2D uFlowTex;
  uniform vec2 uResolution;
  uniform vec2 uTexSize;
  uniform float uTime;
  uniform float uCycle;
  uniform float uAmp;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uScrollDim;
  uniform float uAlmondTint;
  uniform float uNightCafeTint;

  varying vec2 vUv;

  vec2 toCoverImageUV(vec2 screenUv, float zoom) {
    float safeZoom = max(0.0001, zoom);
    vec2 centered = (screenUv - 0.5) / safeZoom + 0.5;
    vec2 uv = vec2(centered.x, 1.0 - centered.y);
    float screenAspect = max(0.0001, uResolution.x / max(1.0, uResolution.y));
    float texAspect = max(0.0001, uTexSize.x / max(1.0, uTexSize.y));

    if (screenAspect > texAspect) {
      float scale = texAspect / screenAspect;
      uv.y = (uv.y - 0.5) * scale + 0.5;
    } else {
      float scale = screenAspect / texAspect;
      uv.x = (uv.x - 0.5) * scale + 0.5;
    }
    return uv;
  }

  vec2 sampleFlow(vec2 uv, vec2 pointerImg, float texAspect) {
    vec3 f = texture2D(uFlowTex, clamp(uv, 0.002, 0.998)).rgb;
    vec2 v = (f.rg * 2.0 - 1.0) * f.b;

    // Interactive circular stir around cursor
    vec2 d = uv - pointerImg;
    d.x *= texAspect;
    float r = length(d);
    float env = smoothstep(0.0, 0.035, r) * exp(-(r * r) / (2.0 * 0.11 * 0.11));
    vec2 mt = r > 0.0001 ? vec2(-d.y, d.x) / r : vec2(0.0);
    mt.x /= texAspect;
    v += mt * env * 1.4 * uPointerActive * f.b;
    return v;
  }

  // 4-step RK2 curved streamline trace along the real brushstroke field
  vec2 traceStreamline(vec2 startUV, float dist, vec2 pointerImg, float texAspect) {
    vec2 p = startUV;
    float stepDist = dist * 0.25;
    for (int i = 0; i < 4; i++) {
      vec2 v1 = sampleFlow(p, pointerImg, texAspect);
      vec2 mid = p - v1 * (stepDist * 0.5);
      vec2 v2 = sampleFlow(mid, pointerImg, texAspect);
      p -= v2 * stepDist;
    }
    return clamp(p, 0.001, 0.999);
  }

  void main() {
    float clampedDim = clamp(uScrollDim, 0.0, 1.0);
    float zoom = 1.0 + clampedDim * 0.08;
    float texAspect = max(0.0001, uTexSize.x / max(1.0, uTexSize.y));
    vec2 imgUV = toCoverImageUV(vUv, zoom);
    vec2 pointerImg = toCoverImageUV(vec2(uPointer.x, 1.0 - uPointer.y), zoom);

    // Gentle foreground cypress breeze sway
    vec4 basePx = texture2D(uTex, clamp(imgUV, 0.001, 0.999));
    float luma = dot(basePx.rgb, vec3(0.299, 0.587, 0.114));
    float cypressBand = (1.0 - smoothstep(0.20, 0.27, imgUV.x)) * smoothstep(0.04, 0.09, imgUV.x);
    float cypressDark = 1.0 - smoothstep(0.10, 0.22, luma);
    vec2 swayUV = imgUV - vec2(sin(uTime * 1.15 + imgUV.y * 6.0) * 0.0038 * cypressBand * cypressDark, 0.0);

    // Spatially-staggered Dual-Phase Blending (zero synchronized pulsing)
    float safeCycle = max(0.001, uCycle);
    float phaseShift = 0.22 * sin(imgUV.x * 5.0 + imgUV.y * 4.0) + 0.15 * cos(imgUV.x * 8.0 - imgUV.y * 6.0);
    float p0 = fract(uTime / safeCycle + phaseShift);
    float p1 = fract(uTime / safeCycle + phaseShift + 0.5);
    float blend = smoothstep(0.0, 1.0, abs(2.0 * p0 - 1.0));

    vec2 uv0 = traceStreamline(swayUV, (p0 - 0.5) * uAmp, pointerImg, texAspect);
    vec2 uv1 = traceStreamline(swayUV, (p1 - 0.5) * uAmp, pointerImg, texAspect);

    vec3 col0 = texture2D(uTex, uv0).rgb;
    vec3 col1 = texture2D(uTex, uv1).rgb;
    vec3 col = mix(col0, col1, blend);

    // Warm starlight & moonlight breathing on bright ochre/yellow brushstrokes
    float starGlow =
      smoothstep(0.56, 0.84, col.r) *
      smoothstep(0.46, 0.76, col.g) *
      (1.0 - smoothstep(0.24, 0.64, col.b));
    float pulse = 0.085 * sin(uTime * 1.6 + imgUV.x * 7.0 + imgUV.y * 5.0);
    col += vec3(1.0, 0.88, 0.45) * starGlow * (0.065 + pulse);

    // Nocturnal veil (#081020) shared with Almond Blossom cyan (#1d4956) in Fevereiro and
    // Night Café green ceiling over red walls in Madrugada; weights match computeVeilWeights.
    vec3 midnightVeil = vec3(0.031, 0.063, 0.125);
    vec3 almondVeil = vec3(0.114, 0.286, 0.337);
    vec3 cafeVeil = mix(vec3(0.290, 0.078, 0.078), vec3(0.090, 0.220, 0.165), smoothstep(0.35, 0.85, vUv.y));
    float almondTint = clamp(uAlmondTint, 0.0, 1.0);
    float cafeTint = clamp(uNightCafeTint, 0.0, 1.0);
    float tintTotal = max(1.0, almondTint + cafeTint);
    float almondWeight = almondTint / tintTotal;
    float cafeWeight = cafeTint / tintTotal;
    vec3 veilColor =
      midnightVeil * (1.0 - (almondTint + cafeTint) / tintTotal) +
      almondVeil * almondWeight +
      cafeVeil * cafeWeight;
    col = mix(col, veilColor, clampedDim);

    // Soft atmospheric edge vignette
    vec2 vc = vUv - 0.5;
    col *= 1.0 - dot(vc, vc) * 0.4;

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

/** Share of the sky veil per colour; always non-negative and summing to 1. */
export interface VeilWeights {
  midnight: number;
  almond: number;
  nightCafe: number;
}

/**
 * TypeScript mirror of the shader's veil weights: each tint takes its own share and
 * midnight keeps the rest; overlapping tints scale down together to sum to 1.
 * The CSS fallback uses `nightCafe` to split opacity between the Night Café veil and the base veil.
 */
export function computeVeilWeights(almondTint: number, nightCafeTint: number): VeilWeights {
  const almond = clampUnit(almondTint);
  const nightCafe = clampUnit(nightCafeTint);
  const total = Math.max(1, almond + nightCafe);
  return {
    midnight: 1 - (almond + nightCafe) / total,
    almond: almond / total,
    nightCafe: nightCafe / total,
  };
}

export interface StarryGLUniforms {
  readonly uTex: WebGLUniformLocation | null;
  readonly uFlowTex: WebGLUniformLocation | null;
  readonly uResolution: WebGLUniformLocation | null;
  readonly uTexSize: WebGLUniformLocation | null;
  readonly uTime: WebGLUniformLocation | null;
  readonly uCycle: WebGLUniformLocation | null;
  readonly uAmp: WebGLUniformLocation | null;
  readonly uPointer: WebGLUniformLocation | null;
  readonly uPointerActive: WebGLUniformLocation | null;
  readonly uScrollDim: WebGLUniformLocation | null;
  readonly uAlmondTint: WebGLUniformLocation | null;
  readonly uNightCafeTint: WebGLUniformLocation | null;
}

export interface StarryGLResources {
  readonly program: WebGLProgram;
  readonly vertexShader: WebGLShader;
  readonly fragmentShader: WebGLShader;
  readonly buffer: WebGLBuffer;
  readonly paintTexture: WebGLTexture;
  readonly flowTexture: WebGLTexture;
  readonly uniforms: StarryGLUniforms;
  readonly texW: number;
  readonly texH: number;
  dispose: () => void;
}

export interface StarryFrameUniformValues {
  readonly width: number;
  readonly height: number;
  readonly timeSec: number;
  readonly cycle: number;
  readonly amp: number;
  readonly pointerX: number;
  readonly pointerY: number;
  readonly pointerActive: number;
  readonly scrollDim: number;
  readonly almondTint: number;
  readonly nightCafeTint: number;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkProgram(
  gl: WebGLRenderingContext,
  vertexShader: WebGLShader,
  fragmentShader: WebGLShader,
): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) {
    return null;
  }
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function createConfiguredTexture(
  gl: WebGLRenderingContext,
  textureUnit: number,
): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) {
    return null;
  }
  gl.activeTexture(textureUnit);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  return texture;
}

function collectUniformLocations(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
): StarryGLUniforms {
  return {
    uTex: gl.getUniformLocation(program, 'uTex'),
    uFlowTex: gl.getUniformLocation(program, 'uFlowTex'),
    uResolution: gl.getUniformLocation(program, 'uResolution'),
    uTexSize: gl.getUniformLocation(program, 'uTexSize'),
    uTime: gl.getUniformLocation(program, 'uTime'),
    uCycle: gl.getUniformLocation(program, 'uCycle'),
    uAmp: gl.getUniformLocation(program, 'uAmp'),
    uPointer: gl.getUniformLocation(program, 'uPointer'),
    uPointerActive: gl.getUniformLocation(program, 'uPointerActive'),
    uScrollDim: gl.getUniformLocation(program, 'uScrollDim'),
    uAlmondTint: gl.getUniformLocation(program, 'uAlmondTint'),
    uNightCafeTint: gl.getUniformLocation(program, 'uNightCafeTint'),
  };
}

interface CompiledShaderProgram {
  readonly program: WebGLProgram;
  readonly vertexShader: WebGLShader;
  readonly fragmentShader: WebGLShader;
}

interface GpuQuadAndTextures {
  readonly buffer: WebGLBuffer;
  readonly paintTexture: WebGLTexture;
  readonly flowTexture: WebGLTexture;
}

function createShaderProgram(gl: WebGLRenderingContext): CompiledShaderProgram | null {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, STARRY_VERT_SRC);
  if (!vertexShader) {
    return null;
  }
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, STARRY_FRAG_SRC);
  if (!fragmentShader) {
    gl.deleteShader(vertexShader);
    return null;
  }
  const program = linkProgram(gl, vertexShader, fragmentShader);
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }
  return { program, vertexShader, fragmentShader };
}

function deleteShaderProgram(
  gl: WebGLRenderingContext,
  compiled: CompiledShaderProgram,
): void {
  gl.deleteProgram(compiled.program);
  gl.deleteShader(compiled.vertexShader);
  gl.deleteShader(compiled.fragmentShader);
}

function allocateQuadAndTextures(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
): GpuQuadAndTextures | null {
  const buffer = gl.createBuffer();
  if (!buffer) {
    return null;
  }
  const paintTexture = createConfiguredTexture(gl, gl.TEXTURE0);
  if (!paintTexture) {
    gl.deleteBuffer(buffer);
    return null;
  }
  const flowTexture = createConfiguredTexture(gl, gl.TEXTURE1);
  if (!flowTexture) {
    gl.deleteTexture(paintTexture);
    gl.deleteBuffer(buffer);
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(program, 'aPos');
  if (aPos >= 0) {
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  }
  return { buffer, paintTexture, flowTexture };
}

function uploadBackdropTextures(
  gl: WebGLRenderingContext,
  paintTexture: WebGLTexture,
  flowTexture: WebGLTexture,
  img: HTMLImageElement,
  flowData: FlowFieldResult,
): void {
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, paintTexture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, flowTexture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    STARRY_FLOW_WIDTH,
    STARRY_FLOW_HEIGHT,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    flowData.rgba,
  );
}

/**
 * Compiles the Starry Night streamline advection shader, uploads the painting
 * and Structure Tensor textures, and returns disposable WebGL resource handles.
 */
export function initStarryWebGL(
  gl: WebGLRenderingContext,
  img: HTMLImageElement,
  flowData: FlowFieldResult,
  texW: number,
  texH: number,
): StarryGLResources | null {
  const compiled = createShaderProgram(gl);
  if (!compiled) {
    return null;
  }

  const gpuObjects = allocateQuadAndTextures(gl, compiled.program);
  if (!gpuObjects) {
    deleteShaderProgram(gl, compiled);
    return null;
  }

  uploadBackdropTextures(gl, gpuObjects.paintTexture, gpuObjects.flowTexture, img, flowData);

  const uniforms = collectUniformLocations(gl, compiled.program);
  const safeTexW = Math.max(1, texW || 1280);
  const safeTexH = Math.max(1, texH || 1014);

  return {
    program: compiled.program,
    vertexShader: compiled.vertexShader,
    fragmentShader: compiled.fragmentShader,
    buffer: gpuObjects.buffer,
    paintTexture: gpuObjects.paintTexture,
    flowTexture: gpuObjects.flowTexture,
    uniforms,
    texW: safeTexW,
    texH: safeTexH,
    dispose: () => {
      gl.deleteTexture(gpuObjects.paintTexture);
      gl.deleteTexture(gpuObjects.flowTexture);
      gl.deleteBuffer(gpuObjects.buffer);
      deleteShaderProgram(gl, compiled);
    },
  };
}

/** Updates shader uniforms and renders a full-screen advection quad pass. */
export function drawStarryFrame(
  gl: WebGLRenderingContext,
  resources: StarryGLResources,
  frame: StarryFrameUniformValues,
): void {
  const { uniforms, program, paintTexture, flowTexture, texW, texH } = resources;
  gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, paintTexture);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, flowTexture);

  gl.uniform1i(uniforms.uTex, 0);
  gl.uniform1i(uniforms.uFlowTex, 1);
  gl.uniform2f(uniforms.uResolution, Math.max(1, frame.width), Math.max(1, frame.height));
  gl.uniform2f(uniforms.uTexSize, texW, texH);
  gl.uniform1f(uniforms.uTime, frame.timeSec);
  gl.uniform1f(uniforms.uCycle, frame.cycle);
  gl.uniform1f(uniforms.uAmp, frame.amp);
  gl.uniform2f(uniforms.uPointer, frame.pointerX, frame.pointerY);
  gl.uniform1f(uniforms.uPointerActive, frame.pointerActive);
  gl.uniform1f(uniforms.uScrollDim, frame.scrollDim);
  gl.uniform1f(uniforms.uAlmondTint, frame.almondTint);
  gl.uniform1f(uniforms.uNightCafeTint, frame.nightCafeTint);

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
