/**
 * The Zen line of the hero, as plain geometry.
 *
 * The same points feed the still SVG (at build time) and the WebGL tube (in the
 * browser), so one can replace the other without a visible jump.
 *
 * Local units: the line lives in a square box, origin in the middle, half the
 * box side = 1. x points right, y points down, z points at the viewer.
 */
export type Vec3 = [number, number, number];
export type Variant = 'wide' | 'narrow';

interface Shape {
  /** Where the line leaves the box, and so the screen. */
  exitX: number;
  /** Turns of the winding. */
  turns: number;
  /** Shifts the tangle sideways. */
  dx: number;
  /** Where the winding starts, in radians. */
  phase: number;
  /** Direction of the winding: -1 mirrors it, so it can leave to the right. */
  flip: 1 | -1;
  /** Extra small turns around the centre: how many, where along the winding, how large. */
  core: { turns: number; at: number; size: number };
  /** Half width and half height of the tangle. */
  rx: number;
  ry: number;
}

export const shapes: Record<Variant, Shape> = {
  wide: { exitX: -0.3, turns: 7, dx: 0.12, phase: 2.4, flip: 1, core: { turns: 2, at: 0.5, size: 0.35 }, rx: 1.04, ry: 0.72 },
  narrow: { exitX: 0.86, turns: 5.07, dx: -0.2, phase: Math.PI / 2, flip: -1, core: { turns: 2, at: 0.36, size: 0.32 }, rx: 0.88, ry: 0.8 },
};

/** Distance of the viewer, for the perspective. */
export const VIEW = 5;
/** Tube radius per variant. */
export const RADIUS: Record<Variant, number> = { wide: 0.0165, narrow: 0.021 };

const TAU = Math.PI * 2;

export function catmullRom(points: Vec3[], perSpan: number): Vec3[] {
  const out: Vec3[] = [];
  const at = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < perSpan; k++) {
      const t = k / perSpan;
      out.push(
        [0, 1, 2].map(
          (n) =>
            0.5 *
            (2 * b[n] +
              (c[n] - a[n]) * t +
              (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
              (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t),
        ) as Vec3,
      );
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Spreads n points evenly along the length of a polyline. */
export function resample(points: Vec3[], n: number): Vec3[] {
  const len = [0];
  for (let i = 1; i < points.length; i++) {
    const [p, q] = [points[i - 1], points[i]];
    len.push(len[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]));
  }
  const total = len[len.length - 1];
  const out: Vec3[] = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const target = (total * i) / (n - 1);
    while (j < points.length - 1 && len[j] < target) j++;
    const f = (target - len[j - 1]) / (len[j] - len[j - 1] || 1);
    const [p, q] = [points[j - 1], points[j]];
    out.push([0, 1, 2].map((k) => p[k] + (q[k] - p[k]) * f) as Vec3);
  }
  return out;
}

/** Index where the straight tail begins. From here on, every state is identical. */
function tailStart(points: Vec3[], exitX: number): number {
  let i = points.length - 1;
  while (i > 0 && Math.abs(points[i - 1][0] - exitX) < 1e-4) i--;
  return i;
}

/** Rounds a line off, like pulling gently on a string. The tail stays exact. */
function relax(points: Vec3[], amount: number, exitX: number): Vec3[] {
  const n = points.length;
  const tail = tailStart(points, exitX);
  return points.map((p, i) => {
    // The closer to the tail, the shorter the reach, so the two always join.
    const reach = Math.min(amount, (tail - i) * 0.4);
    if (reach < 0.3) return p;
    const span = Math.ceil(reach * 2.5);
    const sum: Vec3 = [0, 0, 0];
    let total = 0;
    for (let k = -span; k <= span; k++) {
      const q = points[Math.max(0, Math.min(n - 1, i + k))];
      const w = Math.exp(-(k * k) / (2 * reach * reach));
      for (let c = 0; c < 3; c++) sum[c] += q[c] * w;
      total += w;
    }
    return sum.map((v) => v / total) as Vec3;
  });
}

/** State 1: wound by hand. Loops of changing size on a slowly turning plane. */
export function tangle(variant: Variant, n: number): Vec3[] {
  const s = shapes[variant];
  const steps = s.turns * 9;
  // Comes in from the left, far back, behind the headline on wide screens.
  const points: Vec3[] =
    variant === 'wide'
      ? [[-4.6, 0.75, -0.95], [-3.4, 0.95, -0.95], [-2.5, 1.32, -1.05], [-1.75, 1.3, -1.1]]
      : [[-2.8, 0.1, -0.8], [-1.9, 0.4, -0.8], [-1.1, 0.72, -0.7]];

  // The winding, with whole extra turns slipped in for the core. Because they are
  // whole turns, the outer loops keep their shape however dense the centre gets.
  const coreAt = Math.round(s.core.at * steps);
  const coreSteps = s.core.turns * 9;
  const moments: { u: number; extra: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    moments.push({ u: i / steps, extra: i > coreAt ? 1 : 0 });
    if (i === coreAt) for (let k = 1; k < coreSteps; k++) moments.push({ u: i / steps, extra: k / coreSteps });
  }

  for (const { u, extra } of moments) {
    const a = (u * s.turns + extra * s.core.turns) * TAU + s.phase;
    const inCore = Math.min(1, Math.sin(extra * Math.PI) * 1.6);
    const loop = 0.72 + 0.24 * Math.sin(u * TAU * 1.7 + 0.6) + 0.1 * Math.sin(u * TAU * 4.3);
    const size = loop + (s.core.size + 0.14 * Math.cos(extra * 9) - loop) * inCore;
    const tilt = u * TAU * 0.85 + 0.5 * Math.sin(u * TAU * 1.3);
    const squash = 0.68 + 0.26 * Math.sin(u * TAU * 2.1 + 1);
    const lx = Math.cos(a) * size;
    const ly = Math.sin(a) * size * squash;
    const cx = 0.34 * Math.sin(u * TAU * 1.15 + 3.6);
    const cy = 0.18 * Math.sin(u * TAU * 1.9 + 0.4);
    points.push([
      (lx * Math.cos(tilt) - ly * Math.sin(tilt) + cx) * s.flip * s.rx + s.dx,
      (lx * Math.sin(tilt) + ly * Math.cos(tilt) + cy) * s.ry,
      0.75 * Math.sin(a * 0.5 - extra * s.core.turns * Math.PI + u * 9 + extra * TAU) * size + 0.25 * Math.cos(a * 1.5 - extra * s.core.turns * Math.PI),
    ]);
  }

  // Leaves straight down, always at exitX.
  const x = s.exitX;
  if (variant === 'narrow') points.push([0.6, 0.74, 0.1], [0.8, 0.9, 0.05], [x, 1.12, 0]);
  else points.push([x, 0.95, 0.1]);
  points.push([x, 1.3, 0], [x, 2, 0], [x, 3.4, 0], [x, 5.2, 0]);
  const even = resample(catmullRom(points, 14), n);
  return relax(even, n * 0.0075, x);
}

/** State 2: the loops pulled out into one loose wave. */
export function wave(variant: Variant, n: number): Vec3[] {
  return relax(tangle(variant, n), n * 0.05, shapes[variant].exitX);
}

/** State 3: straight. The tail keeps its place, the rest lines up above it. */
export function straight(variant: Variant, n: number): Vec3[] {
  const { exitX } = shapes[variant];
  const start = tangle(variant, n);
  const tail = tailStart(start, exitX);
  const end = start[tail][1];
  return start.map((p, i): Vec3 => [exitX, i >= tail ? p[1] : end - ((tail - i) / tail) * (end + 1.8), 0]);
}

/** Scale of a point as seen by the viewer. Shared with the shader. */
export const perspective = (z: number) => VIEW / (VIEW - z);

/** Share of full Marigold left at a depth; the rest fades into Pine. */
export const light = (z: number) => {
  const t = Math.max(0, Math.min(1, (z + 0.95) / 1.5));
  return 0.24 + 0.76 * t * t * (3 - 2 * t);
};
