/** The pinned section: scroll position in, picture out. Nothing moves by itself. */
import { dayLine, type DayLine } from '../lib/day-line';
import type { Vec3 } from '../lib/zen-line';
import { calm, clamp, onScroll, wide } from './motion';

const section = document.querySelector<HTMLElement>('[data-day]');
if (section && !calm) mount(section);

function mount(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>('[data-stage]')!;
  const back = section.querySelector<HTMLCanvasElement>('[data-back]')!;
  const front = section.querySelector<HTMLCanvasElement>('[data-front]')!;
  const closing = section.querySelector<HTMLElement>('[data-closing]')!;
  const jobs = [...section.querySelectorAll<HTMLElement>('[data-job]')];
  const objects = jobs.map((job) => job.querySelector<HTMLElement>('[data-object]')!);
  const layers = [back.getContext('2d')!, front.getContext('2d')!];

  const TILT = [-13, 9, -7, 12, -10];
  /** Share of the line that is on the move at any moment. */
  const SPREAD = 0.34;
  /** Points per drawn piece. */
  const PIECE = 3;
  /** Strands nearer than this pass in front of the objects. */
  const NEAR = 0.5;

  let line: DayLine;
  /** When each point starts to move: every job gets the same share of the scroll. */
  let turn: number[] = [];
  /** Points that stay behind their own object, so no strand ends on top of it. */
  let behind: boolean[] = [];
  let stroke = 8;
  let progress = -1;

  const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

  // Steps from faded into the ground (far) to full Pine (near).
  const pine = [11, 43, 36];
  const mist = [233, 239, 235];
  const SHADES = 32;
  const shades = Array.from({ length: SHADES + 1 }, (_, i) => {
    const k = 0.26 + 0.74 * (i / SHADES);
    return `rgb(${pine.map((c, n) => Math.round(mist[n] + (c - mist[n]) * k)).join(' ')})`;
  });

  function measure() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const css = getComputedStyle(section);
    const share = (name: string) => parseFloat(css.getPropertyValue(name));
    // Let the browser work out the CSS lengths.
    const probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;left:var(--exit);width:var(--stroke)';
    stage.append(probe);
    const exit = probe.offsetLeft + (parseFloat(getComputedStyle(probe).left) - probe.offsetLeft);
    stroke = parseFloat(getComputedStyle(probe).width);
    probe.remove();

    const x = wide.matches ? exit : 76;
    const stations = jobs.map((_, i): [number, number] => [x, h * (share('--first') + share('--step') * i)]);
    const turnIn = h * share('--turn-in');
    const turnOut = h * share('--turn-out');
    const path: [number, number][] = wide.matches
      ? [[exit, 0], [exit, h]]
      : [[exit, 0], [exit, turnIn], [x, turnIn], [x, turnOut], [24, turnOut], [24, h]];

    line = dayLine({ width: w, height: h, path, radius: 36, stations, narrow: !wide.matches, points: wide.matches ? 1300 : 900 });
    const last = line.from.length - 1;
    const marks = [0, ...line.carry, last];
    turn = line.from.map((_, i) => {
      const g = Math.max(1, marks.findIndex((m) => m >= i));
      return (g - 1 + (i - marks[g - 1]) / (marks[g] - marks[g - 1])) / (marks.length - 1);
    });
    behind = line.from.map(() => false);
    const clear = objects[0].offsetWidth * 0.78;
    for (const c of line.carry) {
      for (const step of [-1, 1]) {
        for (let i = c; line.from[i] && Math.hypot(line.from[i][0] - line.from[c][0], line.from[i][1] - line.from[c][1]) < clear; i += step) behind[i] = true;
      }
    }

    const ratio = Math.min(devicePixelRatio, 2);
    for (const ctx of layers) {
      ctx.canvas.width = w * ratio;
      ctx.canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    draw();
  }

  function draw() {
    const { from, to, carry } = line;
    const last = from.length - 1;
    const run = clamp((progress - 0.04) / 0.84);
    // The line straightens from the top down, one job after another.
    const settle = (i: number) => ease(clamp((run * (1 + SPREAD) - turn[i]) / SPREAD));

    const now: Vec3[] = from.map((a, i) => {
      const w = settle(i);
      const b = to[i];
      return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w, a[2] * (1 - w)];
    });

    for (const ctx of layers) {
      ctx.clearRect(0, 0, stage.clientWidth, stage.clientHeight);
      ctx.lineJoin = 'round';
    }

    const pieces: { at: number; z: number }[] = [];
    for (let i = 0; i < last; i += PIECE) pieces.push({ at: i, z: now[Math.min(i + 1, last)][2] });
    pieces.sort((a, b) => a.z - b.z);
    for (const { at, z } of pieces) {
      const ctx = layers[z > NEAR && !behind[at] ? 1 : 0];
      const end = Math.min(at + PIECE, last);
      ctx.beginPath();
      ctx.moveTo(now[at][0], now[at][1]);
      for (let i = at + 1; i <= end; i++) ctx.lineTo(now[i][0], now[i][1]);
      const width = stroke * (1 + z * 0.16);
      if (Math.abs(z) > 0.02) {
        ctx.lineCap = 'butt';
        ctx.lineWidth = width * (1 + 0.8 * Math.min(1, Math.abs(z) * 3));
        ctx.strokeStyle = '#e9efeb';
        ctx.stroke();
      }
      ctx.lineCap = at === 0 || end === last ? 'butt' : 'round';
      ctx.lineWidth = width;
      // z = 0 is the finished line, in full Pine.
      ctx.strokeStyle = shades[Math.round(clamp(1 + z * 0.95) * SHADES)];
      ctx.stroke();
    }

    const settled = carry.map(settle);
    objects.forEach((object, i) => {
      const at = now[carry[i]];
      const goal = to[carry[i]];
      const w = settled[i];
      const next = i < 4 ? settled[i + 1] : clamp((progress - 0.84) / 0.07);
      object.style.transform =
        `translate(calc(-50% + ${(at[0] - goal[0]).toFixed(1)}px), calc(-50% + ${(at[1] - goal[1]).toFixed(1)}px)) ` +
        `rotate(${(TILT[i] * (1 - w)).toFixed(2)}deg) scale(${(1.12 - 0.12 * w).toFixed(3)})`;
      jobs[i].style.setProperty('--s', clamp((w - 0.75) / 0.25).toFixed(3));
      // The label waits until the strands have moved on from its place.
      jobs[i].style.setProperty('--l', clamp((next - 0.3) / 0.45).toFixed(3));
      // Marigold marks the one job being handled right now.
      jobs[i].style.setProperty('--h', (clamp((w - 0.4) / 0.15) * (1 - clamp((next - 0.4) / 0.15))).toFixed(3));
    });
    closing.style.setProperty('--s', clamp((progress - 0.9) / 0.06).toFixed(3));
  }

  function read() {
    const next = clamp(-section.getBoundingClientRect().top / (section.offsetHeight - stage.offsetHeight));
    if (next === progress) return;
    progress = next;
    draw();
  }

  section.dataset.live = '';
  progress = 0;
  measure();
  onScroll(read);
  new ResizeObserver(() => {
    measure();
    read();
  }).observe(stage);
}
