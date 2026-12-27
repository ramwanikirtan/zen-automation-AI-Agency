/**
 * Before-and-after drawings of the sample projects. The same line is tangled in
 * the first half and in order in the second.
 */
import { box, curve, dot, lines, type Bit, type Graphic, type P } from './service-graphics';

/** Invoices: loose pages caught in a knot, then five pages in three folders. 600 x 640. */
function accounting(): Graphic {
  const pages: P[] = [[150, 95], [330, 60], [490, 130], [395, 225], [215, 235]];
  const turn = [-16, 11, -7, 18, 9];
  return {
    d:
      'M0 0' +
      curve([[0, 0], [6, 62], [80, 132], pages[0], [240, 25], pages[1], [430, 45], [555, 60], pages[2], [500, 215], pages[3], [290, 130], [180, 160], pages[4], [320, 290], [470, 265], [300, 150], [90, 230], [16, 290], [0, 350]]) +
      lines([[0, 350], [0, 380], [560, 380], [560, 450], [100, 450], [100, 520], [560, 520], [560, 590], [0, 590], [0, 640]]),
    bits: [
      ...pages.map(([x, y], i): Bit => box(x, y, 58, 76, 'sage', turn[i])),
      ...[0, 1, 2, 3, 4, 5].map((i): Bit => box(170 + i * 62, 415, 44, 34)),
      ...[0, 1, 2, 3].map((i): Bit => box(170 + i * 62, 485, 44, 34)),
      ...[0, 1, 2].map((i): Bit => box(170 + i * 62, 555, 44, 34, i === 2 ? 'marigold' : 'pine')),
    ],
  };
}

/** Appointments: the line sags where a time is free, then runs level when all are taken. 600 x 560. */
function clinic(): Graphic {
  const xs = [80, 176, 272, 368, 464, 560];
  const empty = [1, 4];
  const top = 110;
  const points: P[] = [[0, 0], [0, top - 40], [30, top]];
  xs.forEach((x, i) => {
    if (empty.includes(i)) points.push([x - 30, top + 34], [x, top + 120], [x + 30, top + 34]);
    else points.push([x, top]);
  });
  const down: P[] = [[596, top + 60], [560, 285], [420, 275], [300, 275]];
  return {
    d: 'M0 0' + curve([...points, ...down]) + lines([[300, 275], [0, 275], [0, 345]], 60) + lines([[0, 345], [0, 420], [596, 420], [596, 500], [0, 500], [0, 560]]),
    bits: [
      ...xs.flatMap((x, i): Bit[] => (empty.includes(i) ? [dot(x, top - 6, 7, 'sage')] : [box(x, top, 58, 58)])),
      ...xs.map((x, i): Bit => box(x - 14, 420, 58, 58, i === 4 ? 'marigold' : 'pine')),
    ],
  };
}

/** Order questions, for narrow screens: many questions, one parcel. 600 x 620. */
function webshop(): Graphic {
  const asks: P[] = [[110, 90], [270, 50], [430, 95], [540, 190], [380, 215], [210, 180], [90, 265]];
  return {
    d:
      'M0 0' +
      curve([[0, 0], [16, 60], asks[0], [190, 150], asks[1], [350, 20], asks[2], [500, 60], asks[3], [470, 280], asks[4], [300, 110], asks[5], [230, 290], [345, 345], [425, 290], [325, 250], [205, 305], asks[6], [14, 316], [0, 380]]) +
      lines([[0, 380], [0, 470], [360, 470]]) +
      lines([[360, 470], [360, 400], [520, 400], [520, 560], [360, 560], [360, 470], [360, 560], [0, 560], [0, 620]], 10),
    bits: [...asks.map(([x, y]) => dot(x, y, 20, 'sage')), dot(120, 470, 15), dot(200, 470, 15), dot(280, 470, 15), box(440, 420, 46, 40, 'marigold')],
  };
}

export const sampleGraphics = { accounting: accounting(), clinic: clinic(), webshop: webshop() };
export const sampleHeights = { accounting: 640, clinic: 560, webshop: 620 };

/**
 * Order questions, for wide screens: 1320 x 440. The line enters and leaves at x.
 */
export function webshopWide(x: number): Graphic {
  const asks: P[] = [[330, 120], [175, 75], [60, 170], [150, 290], [300, 330], [410, 235], [240, 195]];
  return {
    d:
      `M${x} 0` +
      curve([[x, 0], [x - 8, 56], [x - 100, 96], [470, 60], asks[0], [250, 30], asks[1], [70, 80], asks[2], [90, 260], asks[3], [230, 370], asks[4], [430, 330], asks[5], [350, 130], asks[6], [110, 190], [200, 330], [420, 300], [500, 225], [600, 215]]) +
      lines([[600, 215], [1060, 215]]) +
      lines([[1060, 215], [1060, 90], [1290, 90], [1290, 340], [1060, 340], [1060, 215], [1060, 340]], 14) +
      lines([[1060, 340], [1060, 390], [x, 390], [x, 440]], 26),
    bits: [...asks.map(([a, b]) => dot(a, b, 21, 'sage')), dot(760, 215, 17), dot(850, 215, 17), dot(940, 215, 17), box(1175, 122, 70, 64, 'marigold')],
  };
}
