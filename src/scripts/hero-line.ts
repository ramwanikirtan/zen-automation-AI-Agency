/**
 * The live 3D line, in plain WebGL: one tube, two draw calls.
 */
import { RADIUS, straight, tangle, VIEW, wave, type Vec3 } from '../lib/zen-line';

const RINGS = 1100;
const SIDES = 10;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** Turns v into a unit vector at a right angle to t. */
const square = (v: Vec3, t: Vec3): Vec3 => {
  const d = dot(v, t);
  return unit([v[0] - t[0] * d, v[1] - t[1] * d, v[2] - t[2] * d]);
};
const tangents = (p: Vec3[]) =>
  p.map((_, i) => unit(sub(p[Math.min(i + 1, p.length - 1)], p[Math.max(i - 1, 0)])));

function buildGeometry() {
  const states = [tangle('wide', RINGS), wave('wide', RINGS), straight('wide', RINGS)];
  const dirs = states.map(tangents);

  // Carry one side vector along the tangle so the tube never twists, then lean
  // the same vector onto the calmer states so blending stays clean.
  const sides: Vec3[][] = [[], [], []];
  let carried: Vec3 = [0, 0, 1];
  for (let i = 0; i < RINGS; i++) {
    carried = square(carried, dirs[0][i]);
    sides[0].push(carried);
    sides[1].push(square(carried, dirs[1][i]));
    sides[2].push(square(sides[1][i], dirs[2][i]));
  }

  const count = RINGS * SIDES;
  const spread = (list: Vec3[]) => {
    const out = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) out.set(list[Math.floor(i / SIDES)], i * 3);
    return out;
  };

  /** Three numbers per corner, except "angle" with one. */
  const attributes: Record<string, Float32Array> = {};
  ['A', 'B', 'C'].forEach((name, k) => {
    attributes[`p${name}`] = spread(states[k]);
    attributes[`t${name}`] = spread(dirs[k]);
    attributes[`n${name}`] = spread(sides[k]);
  });

  const ring = new Float32Array(count);
  const index: number[] = [];
  for (let i = 0; i < RINGS; i++) {
    for (let s = 0; s < SIDES; s++) {
      const v = i * SIDES + s;
      ring[v] = (s / SIDES) * Math.PI * 2;
      if (i < RINGS - 1) {
        const w = i * SIDES + ((s + 1) % SIDES);
        index.push(v, w, v + SIDES, w, w + SIDES, v + SIDES);
      }
    }
  }
  attributes.angle = ring;
  return { attributes, index: new Uint16Array(index) };
}

const vertexShader = /* glsl */ `
  precision highp float;
  attribute vec3 pA, pB, pC, tA, tB, tC, nA, nB, nC;
  attribute float angle;
  uniform float uProgress, uTime, uRadius, uPull, uHalf, uBias;
  uniform vec2 uSize, uCentre, uPointer;
  varying vec3 vNormal;
  varying float vDepth;

  mat3 turn(float x, float y) {
    float cx = cos(x), sx = sin(x), cy = cos(y), sy = sin(y);
    return mat3(cy, sx * sy, -cx * sy, 0.0, cx, sx, sy, -sx * cy, cx * cy);
  }

  void main() {
    float ab = smoothstep(0.0, 0.6, uProgress);
    float bc = smoothstep(0.45, 1.0, uProgress);
    vec3 p = mix(mix(pA, pB, ab), pC, bc);
    vec3 t = normalize(mix(mix(tA, tB, ab), tC, bc) + vec3(0.0, 1e-4, 0.0));
    vec3 n = mix(mix(nA, nB, ab), nC, bc) + vec3(1e-4, 0.0, 0.0);

    // Only the wound part drifts. The ends keep still, so the exit never moves.
    float body = (1.0 - smoothstep(0.75, 1.15, p.y)) * smoothstep(-1.7, -1.1, p.x) * (1.0 - ab);
    mat3 r = turn(0.09 * sin(uTime * 0.31) * body, 0.2 * sin(uTime * 0.23) * body);
    p = r * p;
    t = r * t;
    n = r * n;

    // Near the pointer the strands give way a little.
    vec2 away = p.xy - uPointer;
    float near = exp(-dot(away, away) / 0.16) * uPull * body;
    p.xy += away * near * 0.45;
    p.z *= 1.0 + near * 0.35;

    n = normalize(n - t * dot(n, t));
    vec3 b = cross(t, n);
    vNormal = cos(angle) * n + sin(angle) * b;
    vDepth = p.z;
    p += vNormal * uRadius;

    vec2 px = uCentre + p.xy * uHalf * ${VIEW.toFixed(1)} / (${VIEW.toFixed(1)} - p.z);
    gl_Position = vec4(px.x / uSize.x * 2.0 - 1.0, 1.0 - px.y / uSize.y * 2.0, -p.z * 0.4 + uBias, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform vec3 uPine, uMarigold;
  uniform float uCasing;
  varying vec3 vNormal;
  varying float vDepth;

  void main() {
    if (uCasing > 0.5) { gl_FragColor = vec4(uPine, 1.0); return; }
    // Matte: one soft key light from the upper left, no highlight.
    float key = dot(normalize(vNormal), normalize(vec3(-0.35, -0.6, 0.75))) * 0.5 + 0.5;
    float shade = mix(0.62, 1.04, smoothstep(0.15, 0.95, key));
    float depth = 0.24 + 0.76 * smoothstep(-0.95, 0.55, vDepth);
    gl_FragColor = vec4(mix(uPine, min(uMarigold * shade, vec3(1.0)), depth), 1.0);
  }
`;

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'WebGL program failed');
  return program;
}

export function mountHeroLine(hero: HTMLElement) {
  const art = hero.querySelector<HTMLElement>('.art')!;
  const box = hero.querySelector<HTMLElement>('[data-hero-box]')!;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl', { antialias: true, alpha: true });
  if (!context) throw new Error('WebGL is not available');
  const gl = context;

  const program = compile(gl);
  gl.useProgram(program);
  const { attributes, index } = buildGeometry();
  for (const [name, data] of Object.entries(attributes)) {
    const place = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(place);
    gl.vertexAttribPointer(place, name === 'angle' ? 1 : 3, gl.FLOAT, false, 0, 0);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    progress: at('uProgress'), time: at('uTime'), pull: at('uPull'), pointer: at('uPointer'),
    half: at('uHalf'), size: at('uSize'), centre: at('uCentre'),
    radius: at('uRadius'), bias: at('uBias'), casing: at('uCasing'),
  };
  gl.uniform3f(at('uPine'), 11 / 255, 43 / 255, 36 / 255);
  gl.uniform3f(at('uMarigold'), 1, 181 / 255, 46 / 255);

  const state = { progress: 0, time: 0, pull: 0, x: 0, y: 0 };

  function paint() {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(uniforms.progress, state.progress);
    gl.uniform1f(uniforms.time, state.time);
    gl.uniform1f(uniforms.pull, state.pull);
    gl.uniform2f(uniforms.pointer, state.x, state.y);
    // The line, then a slightly thicker Pine tube just behind it. That one leaves
    // a clean gap where strands cross.
    for (const [radius, bias, casing] of [[RADIUS.wide, 0, 0], [RADIUS.wide * 1.7, 0.03, 1]]) {
      gl.uniform1f(uniforms.radius, radius);
      gl.uniform1f(uniforms.bias, bias);
      gl.uniform1f(uniforms.casing, casing);
      gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0);
    }
  }

  function measure() {
    const frame = art.getBoundingClientRect();
    const square = box.getBoundingClientRect();
    const ratio = Math.min(Math.max(devicePixelRatio, 1.5), 1.75);
    canvas.width = Math.round(frame.width * ratio);
    canvas.height = Math.round(frame.height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.size, frame.width, frame.height);
    gl.uniform1f(uniforms.half, square.width / 2);
    gl.uniform2f(uniforms.centre, square.left - frame.left + square.width / 2, square.top - frame.top + square.height / 2);
  }

  let visible = true;
  let running = 0;
  let last = 0;
  let pull = 0;
  const target = { x: 0, y: 0 };

  function render(now: number) {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0);
    last = now;
    state.time += dt;
    const ease = 1 - Math.exp(-dt * 5);
    state.pull += (pull - state.pull) * ease;
    state.x += (target.x - state.x) * ease;
    state.y += (target.y - state.y) * ease;
    paint();
    running = requestAnimationFrame(render);
  }
  function update() {
    cancelAnimationFrame(running);
    last = 0;
    if (visible && !document.hidden && 'live' in art.dataset) running = requestAnimationFrame(render);
  }

  hero.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const square = box.getBoundingClientRect();
    target.x = ((event.clientX - square.left) / square.width) * 2 - 1;
    target.y = ((event.clientY - square.top) / square.height) * 2 - 1;
    pull = 1;
  });
  hero.addEventListener('pointerleave', () => (pull = 0));
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(hero);
  new ResizeObserver(() => {
    measure();
    // Below the desktop width the still SVG takes over again.
    if (matchMedia('(min-width: 900px)').matches) art.dataset.live = '';
    else delete art.dataset.live;
    if ('live' in art.dataset) paint();
    update();
  }).observe(art);
  canvas.addEventListener('webglcontextlost', () => {
    delete art.dataset.live;
    update();
  });

  measure();
  art.append(canvas);
  paint();
  art.dataset.live = '';
  update();

  return {
    setProgress(value: number) {
      state.progress = value;
    },
  };
}
