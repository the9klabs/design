import { createRandom } from '../composables/i9kNinoSky';
import type { I9kComponentSize } from '../types/components';

/**
 * The land under I9kNinoSky's winter theme: snow and a snowman in pixels on the
 * sky's own 4px grid, and pines drawn in text characters.
 *
 * Pixel artwork is rows of characters, one per pixel: `.` is empty, any other
 * character is a tone the component colours.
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
export const PINE_ROW_HEIGHT = 13;

/** Each character as a stroke from its cell's top centre. */
const CHAR_STROKES: Record<string, string> = {
  '/': 'm2.5 1l-5 11',
  '\\': 'm-2.5 1l5 11',
  '|': 'm0 .5v12',
  '^': 'm-3 10l3-3l3 3',
};

/**
 * The pine as two SVG paths, centred on x 0 with its point at the top. Strokes
 * rather than text, so it looks the same whatever fonts the visitor has.
 */
export function pinePaths(height: number): { needles: string; snow: string } {
  const paths = { needles: '', snow: '' };
  pineRows(height).forEach(({ snowStart, needles, snowEnd }, row) => {
    const line = snowStart + needles + snowEnd;
    [...line].forEach((char, index) => {
      const covered = index >= snowStart.length && index < line.length - snowEnd.length;
      const x = (index - (line.length - 1) / 2) * CHAR_WIDTH;
      paths[covered ? 'needles' : 'snow'] += `M${x} ${row * PINE_ROW_HEIGHT}${CHAR_STROKES[char]}`;
    });
  });
  return paths;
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

export const DRIFT_TILE_WIDTH = 120;
export const DRIFT_TILE_HEIGHT = 9;
/** The snow is at least this deep, so what stands this far down has its foot buried. */
export const DRIFT_MIN_DEPTH = 3;

/** One repeating tile of rolling snow: a lit crest (`w`), a body (`g`) and a few glints (`s`). */
export function driftRows(): string[] {
  const random = createRandom(9);
  const depth = (x: number) => {
    const turn = (2 * Math.PI * x) / DRIFT_TILE_WIDTH;
    return Math.round(6 + 1.8 * Math.sin(turn) + 1.2 * Math.sin(3 * turn + 1));
  };
  return Array.from({ length: DRIFT_TILE_HEIGHT }, (_, y) =>
    Array.from({ length: DRIFT_TILE_WIDTH }, (_, x) => {
      const below = y - (DRIFT_TILE_HEIGHT - depth(x));
      if (below < 0) return '.';
      if (below === 0) return 'w';
      return random() < 0.05 ? 's' : 'g';
    }).join(''),
  );
}

export interface WinterPine {
  /** Where its trunk stands, as a share of the sky's width from the start edge. */
  x: string;
  /** In rows of characters. */
  height: number;
  far: boolean;
  /** Left out of a narrow sky, where the pines would stand on each other. */
  wide: boolean;
}

// Tall at the edges and low under each planet, so the two frame the sky and Nino's path.
const PINES: readonly WinterPine[] = [
  { x: '8%', height: 9, far: true, wide: true },
  { x: '18%', height: 7, far: true, wide: true },
  { x: '27%', height: 7, far: true, wide: false },
  { x: '39%', height: 5, far: true, wide: true },
  { x: '62%', height: 5, far: true, wide: true },
  { x: '71%', height: 7, far: true, wide: false },
  { x: '81%', height: 7, far: true, wide: true },
  { x: '91%', height: 9, far: true, wide: true },
  { x: '3%', height: 12, far: false, wide: false },
  { x: '12%', height: 8, far: false, wide: true },
  { x: '22%', height: 10, far: false, wide: true },
  { x: '76%', height: 9, far: false, wide: true },
  { x: '86%', height: 8, far: false, wide: true },
  { x: '96%', height: 13, far: false, wide: false },
];

const PINE_SCALE: Record<I9kComponentSize, number> = { sm: 0.7, md: 1, lg: 1.3 };

/** The pines for a sky of this height, far ones first, so the near ones stand in front. */
export function winterPines(size: I9kComponentSize): WinterPine[] {
  return PINES.map((pine) => ({ ...pine, height: Math.round(pine.height * PINE_SCALE[size]) }));
}
