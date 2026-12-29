import { SKY_GRID, createRandom } from '../composables/i9kNinoSky';
import type { I9kComponentSize, I9kNinoSkyTheme } from '../types/components';

/**
 * The land under each of I9kNinoSky's themes but the plain night: ground and
 * landmarks in pixels on the sky's own 4px grid, and trees drawn in text
 * characters.
 *
 * Pixel artwork is rows of characters, one per pixel: `.` is empty, any other
 * character is a tone, which I9kNinoSkyLand colours per theme.
 */
export type PixelRows = readonly string[];

export interface PixelPath {
  tone: string;
  /** One stroked line per run of pixels, in pixel units: stroke it 1 thick. */
  d: string;
}

/** Artwork as one SVG path per tone. */
export function pixelPaths(rows: PixelRows): PixelPath[] {
  const paths = new Map<string, string>();
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/([^.])\1*/g)) {
      const line = `M${run.index} ${y + 0.5}h${run[0].length}`;
      paths.set(run[1], (paths.get(run[1]) ?? '') + line);
    }
  });
  return [...paths].map(([tone, d]) => ({ tone, d }));
}

/** One row of a text-character pine: the boughs that stick out carry snow. */
export interface PineRow {
  snowStart: string;
  needles: string;
  snowEnd: string;
}

const TIER_ROWS = 3;

function pineHalfWidth(row: number): number {
  if (row <= 0) return 0;
  return Math.max(1, Math.round(row * 0.3 + ((row - 1) % TIER_ROWS) * 0.6));
}

/** A pine of `height` rows, its point and its trunk included. */
export function pineRows(height: number): PineRow[] {
  return Array.from({ length: height }, (_, row) => {
    if (row === 0) return { snowStart: '', needles: '^', snowEnd: '' };
    if (row === height - 1) return { snowStart: '', needles: '|', snowEnd: '' };
    const half = pineHalfWidth(row);
    const exposed = Math.max(0, half - pineHalfWidth(row - 1));
    const covered = half - exposed;
    return {
      snowStart: '/'.repeat(exposed),
      needles: `${'/'.repeat(covered)}|${'\\'.repeat(covered)}`,
      snowEnd: '\\'.repeat(exposed),
    };
  });
}

/** One character's cell in CSS px. */
const CHAR_WIDTH = 7;
const CHAR_HEIGHT = 13;

/** Each character as a stroke from its cell's top centre. */
const CHAR_STROKES: Record<string, string> = {
  '/': 'm2.5 1l-5 11',
  '\\': 'm-2.5 1l5 11',
  '|': 'm0 .5v12',
  '^': 'm-3 10l3-3l3 3',
  _: 'm-3.5 11h7',
  '-': 'm-3 6.5h6',
  '(': 'm1.5 .5q-4 6 0 12',
  ')': 'm-1.5 .5q4 6 0 12',
  o: 'm0 4a2.5 2.5 0 1 1-.01 0',
  '*': 'm0 3v7m-3-5.5l6 4m0-4l-6 4',
};

/**
 * Text as SVG paths, one per tone, centred on x 0 with its first row at the
 * top. Strokes rather than text, so it looks the same whatever fonts the
 * visitor has. A space draws nothing.
 */
export function textPaths(
  rows: readonly string[],
  toneOf: (char: string, row: number, index: number) => string,
): PixelPath[] {
  const paths = new Map<string, string>();
  rows.forEach((line, row) => {
    [...line].forEach((char, index) => {
      if (char === ' ') return;
      const tone = toneOf(char, row, index);
      const x = (index - (line.length - 1) / 2) * CHAR_WIDTH;
      const stroke = `M${x} ${row * CHAR_HEIGHT}${CHAR_STROKES[char]}`;
      paths.set(tone, (paths.get(tone) ?? '') + stroke);
    });
  });
  return [...paths].map(([tone, d]) => ({ tone, d }));
}

/** Snow, shade, dark, nose and scarf. */
export const SNOWMAN_ROWS: PixelRows = [
  '...ddddd...',
  '...ddddd...',
  '..ddddddd..',
  '...wwwww...',
  '...wdwdw...',
  '...wwnnn...',
  '...rrrrr...',
  '..wwwwrws..',
  '..wwdwrws..',
  '..wwwwwws..',
  '.wwwwdwwws.',
  '.wwwwwwwws.',
  '.wwwwdwwws.',
  '..wwwwwss..',
];

/** Left half and middle column of symmetrical artwork, as whole rows. */
function mirror(half: PixelRows): string[] {
  return half.map((row) => row + [...row].reverse().join('').slice(1));
}

/** Artwork laid over other artwork, its empty pixels left as they were. */
function stamp(rows: string[], art: PixelRows, left: number, top: number): void {
  art.forEach((line, y) => {
    const under = [...rows[top + y]];
    [...line].forEach((tone, x) => {
      if (tone !== '.') under[left + x] = tone;
    });
    rows[top + y] = under.join('');
  });
}

const GROUND_WIDTH = 120;
const GROUND_HEIGHT = 9;
/** The ground is at least this deep, so what stands this far down has its foot buried. */
const GROUND_MIN_DEPTH = 3;

/** How deep the rolling ground is at a column of its tile, in pixels. */
function groundDepth(x: number): number {
  const turn = (2 * Math.PI * x) / GROUND_WIDTH;
  return Math.round(6 + 1.8 * Math.sin(turn) + 1.2 * Math.sin(3 * turn + 1));
}

/**
 * One repeating tile of rolling ground: a lit crest (`w`), a body (`g`) and a
 * share of flecks, with `above` empty rows over it for what grows there.
 */
export function groundRows(flecks = 's', share = 0.05, above = 0): string[] {
  const random = createRandom(9);
  return Array.from({ length: above + GROUND_HEIGHT }, (_, y) =>
    Array.from({ length: GROUND_WIDTH }, (_, x) => {
      const below = y - (above + GROUND_HEIGHT - groundDepth(x));
      if (below < 0) return '.';
      if (below === 0) return 'w';
      return random() < share ? flecks[(x + y) % flecks.length] : 'g';
    }).join(''),
  );
}

/** A tile with artwork standing on the ground at each of these columns. */
function plant(rows: string[], plants: readonly [left: number, art: PixelRows][]): string[] {
  for (const [left, art] of plants) {
    const middle = left + Math.floor(art[0].length / 2);
    stamp(rows, art, left, rows.length - groundDepth(middle) - art.length + 1);
  }
  return rows;
}

const FLOWER: PixelRows = ['.p.', 'pyp', '.p.', '.s.', '.s.'];
const DAISY: PixelRows = ['.w.', 'wyw', '.w.', '.s.'];
const GRASS: PixelRows = ['w..', '.w.', '.w.'];

const springGround = () =>
  plant(groundRows('ws', 0.06, 4), [
    [6, FLOWER],
    [15, GRASS],
    [27, DAISY],
    [41, GRASS],
    [48, FLOWER],
    [66, DAISY],
    [73, GRASS],
    [84, FLOWER],
    [99, GRASS],
    [107, DAISY],
  ]);

/** The sea over the sand, glinting in dashes: the ground's lit crest is the foam where they meet. */
const summerGround = () => {
  const random = createRandom(4);
  return groundRows('k', 0.06, 4).map((row) =>
    row.replace(/\.{1,6}/g, ({ length }) => (random() < 0.12 ? 's' : 'b').repeat(length)),
  );
};

const LEAF_PILE: PixelRows = mirror([
  '.......p',
  '....p.qp',
  '...qppkq',
  '..pqqpqp',
  '.qpkqppq',
  'pqppqpkp',
  'qppqppqp',
]);

const autumnGround = () => groundRows('pqk', 0.16);

const HOUSE_LOW: PixelRows = ['t.t.t.t.t', 'ttttttttt', 'ttyttttyt', 'ttttttttt', 'ttttttttt'];
const HOUSE_TALL: PixelRows = [
  'ttttttt',
  'ttttttt',
  'tyttytt',
  'ttttttt',
  'ttttyt.',
  'ttttttt',
  'ttttttt',
];
const HOUSE_DOME: PixelRows = mirror([
  '....t',
  '..ttt',
  '.tttt',
  '.tttt',
  'ttttt',
  'ttytt',
  'ttttt',
]);

const ramadanGround = () =>
  plant(groundRows('s', 0.05, 7), [
    [2, HOUSE_LOW],
    [13, HOUSE_TALL],
    [22, HOUSE_LOW],
    [38, HOUSE_DOME],
    [48, HOUSE_LOW],
    [63, HOUSE_TALL],
    [71, HOUSE_LOW],
    [87, HOUSE_LOW],
    [97, HOUSE_DOME],
    [108, HOUSE_TALL],
  ]);

/** A domed mosque between two Mamluk minarets, as in old Cairo. */
const MOSQUE_ROWS: PixelRows = mirror([
  '...k............',
  '...d............',
  '..ddd...........',
  '..ddd..........k',
  '...d...........k',
  '..ddd..........d',
  '..dyd.........dd',
  '..ddd.......dddd',
  '.ddddd.....ddddd',
  '..ddd.....dddddd',
  '..ddd.....dddddd',
  '..dyd....ddddddd',
  '..ddd....ddddddd',
  '..ddd....ddddddd',
  '.ddddd....dddddd',
  '.ddddd...ddyddyd',
  '..ddd....ddddddd',
  '..ddd..d.d.d.d.d',
  '..dyd.dddddddddd',
  '..ddd.dddddddddd',
  '.ddddddddddddddd',
  '.ddddddddddddddd',
  '.ddddddddddddddd',
  '.ddddddddddddddd',
  '.ddddddddddddddd',
  '.ddddddddddddddd',
]);

/** A big fanous standing on the ground: brass, coloured glass and a light inside. */
const FANOUS_ROWS: PixelRows = mirror([
  '.......k',
  '......k.',
  '.......k',
  '......kk',
  '.....kkk',
  '....kkqk',
  '...kkqqk',
  '..kkkkkk',
  '...kqkyy',
  '..kqqkyy',
  '..kqqkyy',
  '..krrkyy',
  '..krrkyy',
  '..krrkyy',
  '...krkyy',
  '..kkkkkk',
  '....kkkk',
  '...kkkkk',
  '..kkkkkk',
  '..kkkkkk',
]);

const LANTERN: PixelRows = mirror([
  '...k',
  '..kk',
  '.kkk',
  'kkkk',
  'kqyy',
  'kqyy',
  'kryy',
  '.kkk',
  '..kk',
  '...k',
]);

/** A lantern on a chain this many pixels long. */
const hungLantern = (chain: number): string[] => [
  ...Array.from({ length: chain }, (_, y) => (y % 2 ? '.......' : '...s...')),
  ...LANTERN,
];

/** Tulips in a row, with a butterfly over them. */
const TULIP_ROWS: PixelRows = [
  '.............qq...qq.',
  '.............qyq.qyq.',
  '.............qqqdqqq.',
  '..............qqdqq..',
  '..............qq.qq..',
  '.....................',
  '......q.q.q..........',
  'p.p.p.qqqqq..........',
  'ppppp.qqqqq.n.n.n....',
  'ppppp.qqqqq.nnnnn....',
  'ppppp..qqq..nnnnn.p.p',
  '.ppp....s...nnnnn.ppp',
  '..s.....s....nnn..ppp',
  '..s..s..s.s...s....s.',
  's.s.s...ss..s.s....s.',
  '.sss....s....ss...ss.',
  '..s.....s.....s....s.',
  '..s.....s.....s....s.',
];

/** A striped parasol, a beach ball under it. */
const PARASOL_ROWS: PixelRows = [
  '...........d...........',
  '.........nnwnn.........',
  '.......nnnwwwnnn.......',
  '.....wwnnnwwwnnnww.....',
  '....wwwnnnwwwnnnwww....',
  '...wwwnnnwwwwwnnnwww...',
  '..nwwwnnnwwwwwnnnwwwn..',
  '.nnwwwnnnwwwwwnnnwwwnn.',
  '.nn.ww.nn..d..nn.ww.nn.',
  '...........d...........',
  '...........d...........',
  '...........d...........',
  '...........d...........',
  '...........d.....rrw...',
  '...........d....rrwwn..',
  '...........d...rrrwwnn.',
  '...........d...wwwdnnn.',
  '...........d...nnwwrrr.',
  '...........d....nwwrr..',
  '...........d.....wrr...',
];

/** A pumpkin beside a pile of leaves. */
const PUMPKIN_ROWS: PixelRows = [
  '.......s..............',
  '......ss..............',
  '......s...............',
  '..nnnqsnqnnn..........',
  '.nnnqnnnnqnnn.........',
  'nnnnqnnnnnqnnn........',
  'nnnqnnnnnnqnnn......p.',
  'nnnqnnnnnnqnnn...p.qp.',
  'nnnqnnnnnnqnnq..qppqpp',
  'nnnnqnnnnnqnnq.pqpkqpq',
  '.nnnqnnnnqnnq.pppqpppq',
  '..nnnqnnqnqq.qpkqpqqpp',
];

export interface LandPiece {
  /** Where its middle stands, as a share of the sky's width from the start edge. */
  x: string;
  paths: PixelPath[];
  transform: string;
  /** Drawn in text characters, not pixels. */
  text: boolean;
  /** Hangs from the sky's top edge rather than standing on the ground. */
  hangs: boolean;
  far: boolean;
  /** Left out of a narrow sky, where the pieces would stand on each other. */
  wide: boolean;
}

export interface NinoSkyLand {
  /** One tile of ground, which repeats along the sky's foot. */
  ground: PixelRows;
  behind: LandPiece[];
  front: LandPiece[];
}

/** How far under the sky's foot line everything stands, so the ground covers its feet. */
const FOOT = GROUND_MIN_DEPTH * SKY_GRID;
const FAR_SCALE = 0.75;

function pixels(x: string, rows: PixelRows, { hangs = false, wide = false } = {}): LandPiece {
  const top = hangs ? 0 : -rows.length * SKY_GRID - FOOT;
  return {
    x,
    paths: pixelPaths(rows),
    transform: `translate(${(-rows[0].length * SKY_GRID) / 2} ${top}) scale(${SKY_GRID})`,
    text: false,
    hangs,
    far: false,
    wide,
  };
}

interface TreeSpot {
  x: string;
  /** In rows of characters, for a sky of the middle height. */
  height: number;
  far?: boolean;
  wide?: boolean;
  /** Leans toward the end edge instead of the start edge. */
  flip?: boolean;
}

const TREE_SCALE: Record<I9kComponentSize, number> = { sm: 0.7, md: 1, lg: 1.3 };

function trees(
  size: I9kComponentSize,
  spots: readonly TreeSpot[],
  draw: (height: number) => PixelPath[],
): LandPiece[] {
  return spots.map(({ x, height, far = false, wide = false, flip = false }) => {
    const rows = Math.round(height * TREE_SCALE[size]);
    const scale = far ? FAR_SCALE : 1;
    return {
      x,
      paths: draw(rows),
      transform: `translate(0 ${-rows * CHAR_HEIGHT * scale - FOOT}) scale(${flip ? `${-scale} ${scale}` : scale})`,
      text: true,
      hangs: false,
      far,
      wide,
    };
  });
}

/** Snow on the boughs that stick out, needles everywhere else. */
export function pinePaths(height: number): PixelPath[] {
  const rows = pineRows(height);
  return textPaths(
    rows.map(({ snowStart, needles, snowEnd }) => snowStart + needles + snowEnd),
    (_, row, index) => {
      const { snowStart, needles } = rows[row];
      const covered = index >= snowStart.length && index < snowStart.length + needles.length;
      return covered ? 't' : 'w';
    },
  );
}

/** A crown of characters on as much trunk as the height leaves. */
function crowned(crown: readonly string[], height: number): string[] {
  const middle = Math.floor(crown[0].length / 2);
  const trunk = `${' '.repeat(middle)}|${' '.repeat(middle)}`;
  return [...crown, ...Array<string>(Math.max(1, height - crown.length)).fill(trunk)];
}

const BLOSSOM = ['  (*o*)  ', ' (o*o*o) ', '(*o*o*o*)', ' (o*|*o) ', '   \\|/   '];
const BLOSSOM_SMALL = [' (*o*) ', '(o*o*o)', ' (*|*) '];

function blossomPaths(height: number): PixelPath[] {
  return textPaths(crowned(height < 7 ? BLOSSOM_SMALL : BLOSSOM, height), (char) => {
    if (char === '*') return 'p';
    return 'o()'.includes(char) ? 'q' : 't';
  });
}

const BARE = [
  '    |  *   ',
  ' \\  | / /  ',
  '  \\ |/ / * ',
  '*  \\| /_/  ',
  ' \\_ |/   o ',
  '   \\| _/*  ',
  ' o  |/     ',
];
const BARE_SMALL = ['  \\ |  * ', ' * \\| /  ', '  \\ |/ o ', ' o \\|/   '];

function barePaths(height: number): PixelPath[] {
  return textPaths(crowned(height < 9 ? BARE_SMALL : BARE, height), (char) => {
    if (char === '*') return 'p';
    return char === 'o' ? 'q' : 't';
  });
}

const PALM = ['   _--\\ /--_   ', ' /_ _-\\|/-_ _\\ ', '/ / / /|\\ \\ \\ \\', ' / /  oo  \\ \\  '];

/** A palm, its trunk leaning away from its foot. */
function palmPaths(height: number): PixelPath[] {
  const length = Math.max(2, height - PALM.length);
  const trunk = Array.from({ length }, (_, row) => {
    const lean = Math.round(((row + 1) / length) ** 2 * 2);
    return `${' '.repeat(7 - lean)}()${' '.repeat(6 + lean)}`;
  });
  return textPaths([...PALM, ...trunk], (char, row) => {
    if (row >= PALM.length) return 't';
    return char === 'o' ? 'q' : 'p';
  });
}

// Tall at the edges and low under each planet, so the two frame the sky and Nino's path.
const PINES: readonly TreeSpot[] = [
  { x: '8%', height: 9, far: true, wide: true },
  { x: '18%', height: 7, far: true, wide: true },
  { x: '27%', height: 7, far: true },
  { x: '39%', height: 5, far: true, wide: true },
  { x: '62%', height: 5, far: true, wide: true },
  { x: '71%', height: 7, far: true },
  { x: '81%', height: 7, far: true, wide: true },
  { x: '91%', height: 9, far: true, wide: true },
  { x: '3%', height: 12 },
  { x: '12%', height: 8, wide: true },
  { x: '22%', height: 10, wide: true },
  { x: '76%', height: 9, wide: true },
  { x: '86%', height: 8, wide: true },
  { x: '96%', height: 13 },
];

const BLOSSOMS: readonly TreeSpot[] = [
  { x: '9%', height: 7, far: true, wide: true },
  { x: '25%', height: 6, far: true },
  { x: '39%', height: 5, far: true, wide: true },
  { x: '63%', height: 5, far: true, wide: true },
  { x: '70%', height: 6, far: true },
  { x: '87%', height: 7, far: true, wide: true },
  { x: '4%', height: 9 },
  { x: '17%', height: 7, wide: true },
  { x: '78%', height: 6, wide: true },
  { x: '95%', height: 10 },
];

const PALMS: readonly TreeSpot[] = [
  { x: '12%', height: 7, far: true, wide: true },
  { x: '25%', height: 6, far: true, flip: true, wide: true },
  { x: '76%', height: 6, far: true, wide: true },
  { x: '4%', height: 10, flip: true },
  { x: '19%', height: 7, wide: true },
  { x: '87%', height: 8, flip: true, wide: true },
  { x: '95%', height: 11 },
];

const BARES: readonly TreeSpot[] = [
  { x: '9%', height: 9, far: true, wide: true },
  { x: '24%', height: 7, far: true },
  { x: '41%', height: 6, far: true, wide: true },
  { x: '62%', height: 6, far: true, wide: true },
  { x: '72%', height: 8, far: true },
  { x: '88%', height: 9, far: true, wide: true },
  { x: '4%', height: 11 },
  { x: '16%', height: 8, wide: true },
  { x: '79%', height: 8, wide: true },
  { x: '95%', height: 12 },
];

/** Each lantern's place and the length of its chain, in pixels. A narrow sky keeps two, clear of the planets. */
const LANTERNS = [
  { x: '5%', chain: 14, wide: true },
  { x: '25%', chain: 11, wide: true },
  { x: '36%', chain: 19, wide: false },
  { x: '60%', chain: 17, wide: false },
  { x: '74%', chain: 10, wide: true },
  { x: '95%', chain: 16, wide: true },
];

/** Where each theme's landmark stands: clear of the middle, where Nino drifts. */
const LANDMARK_X = '33%';

const LANDS: Record<Exclude<I9kNinoSkyTheme, 'night'>, (size: I9kComponentSize) => NinoSkyLand> = {
  winter: (size) => ({
    ground: groundRows(),
    behind: trees(size, PINES, pinePaths),
    front: [pixels(LANDMARK_X, SNOWMAN_ROWS)],
  }),
  spring: (size) => ({
    ground: springGround(),
    behind: trees(size, BLOSSOMS, blossomPaths),
    front: [pixels(LANDMARK_X, TULIP_ROWS)],
  }),
  // The palms stand on the sand, in front of the sea.
  summer: (size) => ({
    ground: summerGround(),
    behind: [],
    front: [...trees(size, PALMS, palmPaths), pixels(LANDMARK_X, PARASOL_ROWS)],
  }),
  autumn: (size) => ({
    ground: autumnGround(),
    behind: trees(size, BARES, barePaths),
    front: [pixels(LANDMARK_X, PUMPKIN_ROWS), pixels('68%', LEAF_PILE, { wide: true })],
  }),
  ramadan: (size) => ({
    ground: ramadanGround(),
    behind: [
      // Clear of the crescent, which a narrow sky has no room beside.
      pixels('26%', MOSQUE_ROWS, { wide: true }),
      pixels('78%', MOSQUE_ROWS),
      ...LANTERNS.map(({ x, chain, wide }) =>
        pixels(x, hungLantern(Math.round(chain * TREE_SCALE[size])), { hangs: true, wide }),
      ),
    ],
    front: [pixels('38%', FANOUS_ROWS)],
  }),
};

/** The land of a theme, for a sky of this height; the plain night has none. */
export function ninoSkyLand(
  theme: Exclude<I9kNinoSkyTheme, 'night'>,
  size: I9kComponentSize,
): NinoSkyLand {
  return LANDS[theme](size);
}
