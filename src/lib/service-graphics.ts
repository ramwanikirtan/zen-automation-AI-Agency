/**
 * One graphic per service, each drawn by one unbroken line.
 *
 * Box: 600 x 520. The line always enters at the top left (0,0) and leaves at the
 * bottom left (0,520), so it joins the straight line above and below. Where a
 * drawing needs it, the line runs back over itself, which does not show.
 * "bits" are the small solid shapes the line carries. At most one is Marigold.
 */
export type P = [number, number];
export type Bit = { x: number; y: number; w: number; h: number; r: number; fill: 'pine' | 'sage' | 'marigold'; turn?: number };
export interface Graphic {
  d: string;
  bits: Bit[];
}

const n = (v: number) => Math.round(v * 10) / 10;

/** Straight stretches with rounded corners. */
export function lines(points: P[], radius = 22): string {
  let d = '';
  points.forEach((p, i) => {
    const [a, b] = [points[i - 1], points[i + 1]];
    if (!a) return;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const lb = b ? Math.hypot(b[0] - p[0], b[1] - p[1]) : 0;
    const r = Math.min(radius, la / 2, lb / 2);
    const cross = b ? (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) : 0;
    if (!b || r < 1 || Math.abs(cross) < 1) {
      d += `L${n(p[0])} ${n(p[1])}`;
      return;
    }
    d += `L${n(p[0] + ((a[0] - p[0]) / la) * r)} ${n(p[1] + ((a[1] - p[1]) / la) * r)}`;
    d += `Q${n(p[0])} ${n(p[1])} ${n(p[0] + ((b[0] - p[0]) / lb) * r)} ${n(p[1] + ((b[1] - p[1]) / lb) * r)}`;
  });
  return d;
}

/** A soft curve through all points. */
export function curve(points: P[]): string {
  let d = '';
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d;
}

export const dot = (x: number, y: number, r = 15, fill: Bit['fill'] = 'pine'): Bit => ({ x, y, w: r * 2, h: r * 2, r, fill });
export const box = (x: number, y: number, w: number, h: number, fill: Bit['fill'] = 'pine', turn = 0): Bit => ({
  x, y, w, h, r: Math.min(7, h / 2), fill, turn,
});

/** 1. Loose points caught by one line. */
function leadCapture(): Graphic {
  const caught: P[] = [[95, 120], [235, 50], [370, 130], [270, 235], [130, 290], [250, 385], [420, 330], [470, 190], [570, 270]];
  return {
    d: 'M0 0' + curve([[0, 0], [8, 62], ...caught, [530, 420], [390, 470], [190, 455], [50, 448], [4, 485], [0, 520]]),
    bits: caught.map(([x, y], i) => dot(x, y, 17, i === caught.length - 1 ? 'marigold' : 'pine')),
  };
}

/** 2. A calendar filling up. */
function booking(): Graphic {
  const bits: Bit[] = [];
  const free = [3, 7, 9, 12, 13, 14];
  for (let i = 0; i < 15; i++) {
    const x = 143 + (i % 5) * 91;
    const y = 204 + Math.floor(i / 5) * 92;
    bits.push(free.includes(i) ? dot(x, y, 6, 'sage') : box(x, y, 50, 50, i === 11 ? 'marigold' : 'pine'));
  }
  return {
    d:
      'M0 0' +
      lines([[0, 0], [0, 60], [190, 60]]) +
      lines([[190, 60], [190, 25], [190, 60], [460, 60], [460, 25], [460, 60]], 0) +
      lines([[460, 60], [560, 60], [560, 440], [90, 440], [90, 60], [190, 60]]) +
      lines([[190, 60], [90, 60], [90, 100]]) +
      lines([[90, 100], [90, 140], [560, 140], [560, 160]], 0) +
      lines([[560, 160], [560, 440], [0, 440], [0, 520]]),
    bits,
  };
}

/** 3. Leads moving through stages. */
function crm(): Graphic {
  const y = 215;
  const r = 57;
  const stages = [92, 238, 384, 530];
  let d = 'M0 0' + lines([[0, 0], [0, y], [stages[0] - r, y]]);
  stages.forEach((x) => {
    d += `L${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}A${r} ${r} 0 0 1 ${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}`;
  });
  const cluster: P[][] = [
    [[-18, -20], [18, -20], [-18, 18], [18, 18], [0, 0]],
    [[-16, -12], [16, -12], [0, 16]],
    [[-15, 0], [15, 0]],
  ];
  const bits = cluster.flatMap((c, i) => c.map(([dx, dy]) => dot(stages[i] + dx, y + dy, 9)));
  bits.push(dot(stages[3], y, 24, 'marigold'));
  return { d: d + lines([[587, y], [598, y], [598, 400], [0, 400], [0, 520]]), bits };
}

/** 4. A conversation that branches to a person. */
function support(): Graphic {
  const head = 'A44 44 0 0 1 470 348A44 44 0 0 1 470 260A44 44 0 0 1 470 348';
  return {
    d:
      'M0 0' +
      lines([[0, 0], [0, 125], [60, 125]]) +
      lines([[60, 125], [60, 40], [370, 40], [370, 210], [165, 210], [105, 262], [105, 210], [60, 210], [60, 125]], 26) +
      lines([[60, 125], [60, 40], [370, 40], [370, 125]], 26) +
      lines([[370, 125], [470, 125], [470, 260]]) +
      head +
      'L470 372C405 372 375 405 375 455L565 455C565 405 535 372 470 372C405 372 375 405 375 455' +
      lines([[375, 455], [0, 455], [0, 520]]),
    bits: [dot(150, 125, 14), dot(215, 125, 14), dot(280, 125, 14), dot(470, 190, 17, 'marigold')],
  };
}

/** 5. A line drawing a star. */
function reviews(): Graphic {
  const star: P[] = Array.from({ length: 10 }, (_, i) => {
    // Starts at the left tip and runs clockwise.
    const a = ((198 + i * 36) / 180) * Math.PI;
    const r = i % 2 ? 92 : 205;
    return [310 + Math.cos(a) * r, 225 + Math.sin(a) * r];
  });
  const [tip, foot] = [star[0], star[8]];
  return {
    d:
      'M0 0' +
      lines([[0, 0], [0, tip[1]], tip]) +
      lines([tip, ...star.slice(1), tip], 12) +
      lines([tip, star[9], foot], 12) +
      lines([foot, [0, foot[1]], [0, 520]]),
    bits: [0, 1, 2, 3, 4].map((i) => dot(214 + i * 48, 470, 13, i === 4 ? 'marigold' : 'pine')),
  };
}

/** 6. A messy pile becoming a neat stack. */
function emailAdmin(): Graphic {
  return {
    d:
      'M0 0' +
      curve([
        [0, 0], [10, 66], [80, 112], [230, 40], [420, 30], [500, 100], [360, 165], [190, 130], [230, 50], [390, 70], [450, 160],
        [290, 185], [140, 160], [170, 80], [340, 25], [540, 60], [575, 160], [500, 235],
      ]) +
      lines([[500, 235], [315, 335], [130, 235], [500, 235], [500, 385], [130, 385], [130, 235], [130, 385]], 6) +
      lines([[130, 385], [130, 422], [500, 422], [500, 460], [0, 460], [0, 520]], 12),
    bits: [dot(315, 335, 20, 'marigold')],
  };
}

/** 7. A page turning into neat rows. */
function documents(): Graphic {
  const cells = [175, 265, 355].flatMap((y, row) =>
    [378, 452, 526].map((x, col) => box(x, y, 52, 26, row === 2 && col === 2 ? 'marigold' : 'pine')),
  );
  return {
    d:
      'M0 0' +
      lines([[0, 0], [0, 200], [70, 200]]) +
      lines([[70, 200], [70, 40], [210, 40], [280, 110], [210, 110], [210, 40], [280, 110], [280, 410], [70, 410], [70, 200]], 10) +
      lines([[70, 200], [70, 40], [210, 40], [280, 110], [280, 130]], 10) +
      lines([[280, 130], [580, 130], [580, 220], [330, 220], [330, 310], [580, 310], [580, 400], [330, 400], [330, 465], [0, 465], [0, 520]]),
    bits: [
      box(140, 160, 80, 14, 'sage', -8), box(195, 205, 90, 14, 'sage', 6), box(150, 250, 100, 14, 'sage', -4),
      box(200, 300, 70, 14, 'sage', 10), box(150, 350, 84, 14, 'sage', -7),
      ...cells,
    ],
  };
}

/** 8. A line becoming a chart. */
function reporting(): Graphic {
  const points: P[] = [[70, 300], [160, 340], [250, 235], [340, 270], [430, 150], [560, 55]];
  return {
    d: 'M0 0L0 215' + curve([[0, 215], [12, 275], ...points]) + lines([[560, 55], [560, 430], [0, 430], [0, 520]], 12),
    bits: [
      ...points.slice(0, 5).map(([x, y]): Bit => ({ ...box(x, (y + 30 + 412) / 2, 46, 412 - y - 30, 'sage') })),
      ...points.map(([x, y], i) => dot(x, y, i === 5 ? 21 : 14, i === 5 ? 'marigold' : 'pine')),
    ],
  };
}

/** 9. A sound wave turning into a note. */
function voice(): Graphic {
  const swing = [28, 62, 110, 160, 95, 140, 70, 34];
  const wave: P[] = swing.map((a, i) => [40 + i * 34, 225 + (i % 2 ? a : -a)]);
  return {
    d:
      'M0 0' +
      lines([[0, 0], [0, 225], [22, 225], ...wave, [300, 225], [350, 225]], 15) +
      lines([[350, 225], [350, 65], [575, 65], [575, 385], [350, 385], [350, 225], [350, 460], [0, 460], [0, 520]]),
    bits: [box(440, 130, 100, 16), box(462, 180, 144, 16), box(452, 230, 124, 16), box(462, 320, 144, 44, 'marigold')],
  };
}

/** 10. An open line drawing a new shape. The dots are the part still to be agreed. */
function custom(): Graphic {
  const rest: P[] = [[540, 270], [540, 310], [540, 350], [540, 390], [510, 420], [470, 420], [430, 420], [390, 420], [350, 420], [310, 420], [270, 420], [230, 420], [190, 420]];
  return {
    d:
      'M0 0L0 520L0 420' +
      lines([[0, 420], [110, 420], [110, 240]]) +
      'A85 85 0 0 1 280 240' +
      lines([[280, 240], [280, 310], [385, 310], [385, 70], [540, 70], [540, 215]]),
    bits: [...rest.map(([x, y]) => dot(x, y, 6, 'sage')), dot(540, 215, 22, 'marigold')],
  };
}

export const graphics: Record<string, Graphic> = {
  'lead-capture': leadCapture(),
  booking: booking(),
  crm: crm(),
  support: support(),
  reviews: reviews(),
  'email-admin': emailAdmin(),
  documents: documents(),
  reporting: reporting(),
  voice: voice(),
  custom: custom(),
};
