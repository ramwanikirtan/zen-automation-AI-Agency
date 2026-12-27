/**
 * Geometry of "A working day, untangled". Pure maths, in stage pixels.
 *
 * The line has a tangled and a straight state with the same number of points.
 * Five of those points carry an object, in both states.
 */
import { catmullRom, resample, type Vec3 } from './zen-line';

export interface DayLine {
  from: Vec3[];
  to: Vec3[];
  /** Index of the point that carries each object. */
  carry: number[];
}

/** Where the objects hang in the tangle, as a share of the stage. */
const caught = {
  wide: [[0.5, 0.33], [0.79, 0.2], [0.655, 0.5], [0.87, 0.66], [0.51, 0.76]],
  narrow: [[0.27, 0.31], [0.71, 0.375], [0.36, 0.52], [0.72, 0.655], [0.3, 0.77]],
};

/** Path with rounded corners, as dense points. */
function rounded(points: [number, number][], radius: number): Vec3[] {
  const out: Vec3[] = [];
  points.forEach((p, i) => {
    const a = points[i - 1];
    const b = points[i + 1];
    if (!a || !b) {
      out.push([p[0], p[1], 0]);
      return;
    }
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.min(radius, la / 2, lb / 2);
    const u = [(a[0] - p[0]) / la, (a[1] - p[1]) / la];
    const v = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
    // Quarter circle around the inner corner.
    const c = [p[0] + (u[0] + v[0]) * r, p[1] + (u[1] + v[1]) * r];
    for (let k = 0; k <= 12; k++) {
      const t = (k / 12) * (Math.PI / 2);
      out.push([c[0] - v[0] * r * Math.cos(t) - u[0] * r * Math.sin(t), c[1] - v[1] * r * Math.cos(t) - u[1] * r * Math.sin(t), 0]);
    }
  });
  return out;
}

export function dayLine(opts: {
  width: number;
  height: number;
  /** Corners of the finished line. */
  path: [number, number][];
  radius: number;
  /** Finished place of each object. */
  stations: [number, number][];
  narrow: boolean;
  points: number;
}): DayLine {
  const { width: w, height: h, stations, narrow, points: count } = opts;
  const to = resample(rounded(opts.path, opts.radius), count);
  const carry = stations.map(([x, y]) => {
    let best = 0;
    let far = Infinity;
    to.forEach((p, i) => {
      const d = Math.hypot(p[0] - x, p[1] - y);
      if (d < far) [far, best] = [d, i];
    });
    return best;
  });

  // Between two objects the line winds around the way from one to the other.
  const start = opts.path[0];
  const end = opts.path[opts.path.length - 1];
  const stops: [number, number][] = [
    start,
    ...(narrow ? caught.narrow : caught.wide).map(([x, y]): [number, number] => [x * w, y * h]),
    end,
  ];
  const marks = [0, ...carry, count - 1];
  const turns = narrow ? [1, 2, 3, 2, 2, 1] : [1, 3, 3, 3, 3, 1];
  const reach = narrow ? w * 0.3 : Math.min(w * 0.19, h * 0.32);
  const from: Vec3[] = [];
  let angle = 0.4;

  for (let g = 0; g < marks.length - 1; g++) {
    const [a, b] = [stops[g], stops[g + 1]];
    const steps = turns[g] * 10;
    const span: Vec3[] = [];
    const first = g === 0;
    const last = g === marks.length - 2;
    for (let k = 0; k <= steps; k++) {
      const u = k / steps;
      const swell = Math.sin(u * Math.PI) ** 0.7 * (first || last ? 0.42 : 1);
      const r = reach * swell * (0.82 + 0.3 * Math.sin(g * 2.1 + u * 5));
      const t = angle + u * turns[g] * Math.PI * 2;
      const lean = g * 1.1 + u * 1.4;
      const x = Math.cos(t) * r * 1.25;
      const y = Math.sin(t) * r * (0.72 + 0.2 * Math.sin(g * 1.7));
      // Towards the middle of the stage, so the clumps read as one tangle.
      const pull = Math.sin(u * Math.PI) * (first || last ? 0 : 0.35);
      const cx = a[0] + (b[0] - a[0]) * u;
      const cy = a[1] + (b[1] - a[1]) * u;
      const mx = narrow ? w * 0.5 : w * 0.68;
      span.push([
        cx + (mx - cx) * pull + x * Math.cos(lean) - y * Math.sin(lean),
        cy + (h * 0.5 - cy) * pull + x * Math.sin(lean) * 0.8 + y * Math.cos(lean),
        Math.sin(u * Math.PI) * Math.sin(t * 0.5 + g * 1.9) * 1.1 - 0.15,
      ]);
    }
    if (first && narrow) {
      // Runs around the heading before it reaches the first object.
      span.length = 0;
      const e = start[0];
      span.push([e, -30, 0], [e, h * 0.05, 0], [e, h * 0.12, 0], [e - w * 0.05, h * 0.185, 0], [w * 0.72, h * 0.215, 0]);
      span.push([w * 0.56, h * 0.185, 0.2], [w * 0.47, h * 0.2, 0.2], [w * 0.5, h * 0.245, 0.1], [w * 0.42, h * 0.275, -0.1], [b[0], b[1], -0.15]);
    } else if (first) span.unshift([start[0], -60, -0.1], [start[0], -20, -0.1]);
    if (last && narrow) {
      span.length = 0;
      span.push([a[0], a[1], -0.15], [w * 0.36, h * 0.83, 0], [w * 0.24, h * 0.875, 0], [w * 0.1, h * 0.885, 0], [end[0], h * 0.93, 0], [end[0], h, 0], [end[0], h + 40, 0]);
    } else if (last) span.push([end[0], h + 20, -0.1], [end[0], h + 60, -0.1]);
    const part = resample(catmullRom(span, 8), marks[g + 1] - marks[g] + 1);
    from.push(...(g ? part.slice(1) : part));
    angle += 2.2;
  }

  // Take the corners out where one stretch hands over to the next.
  const soft = from.map((_, i): Vec3 => {
    const edge = Math.min(i, count - 1 - i);
    const reachHere = Math.min(6, edge);
    const s: Vec3 = [0, 0, 0];
    let total = 0;
    for (let k = -reachHere; k <= reachHere; k++) {
      const weight = reachHere + 1 - Math.abs(k);
      for (let c = 0; c < 3; c++) s[c] += from[i + k][c] * weight;
      total += weight;
    }
    return s.map((v) => v / total) as Vec3;
  });
  return { from: soft, to, carry };
}
