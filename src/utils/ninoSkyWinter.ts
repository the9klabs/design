import { SKY_GRID, createRandom, type SkyDot } from '../composables/i9kNinoSky';
import type { I9kComponentSize } from '../types/components';

/**
 * The land under I9kNinoSky's winter theme, on the sky's own 4px grid. It
 * follows the sky's rule for depth: what is far is halftone dots, like the
 * planets, and what is near is solid pixels, like Nino.
 *
 * Artwork is rows of characters, one per pixel: `.` is empty, any other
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

const TIER_ROWS = 6;

function pineHalfWidth(row: number): number {
  return Math.floor(row * 0.17 + (row % TIER_ROWS) * 0.6);
}

/**
 * A pine `height` pixels tall: tiers of boughs (`p`, shaded `q` on the side
 * away from the moon) with snow (`w`) where a bough sticks out, on a trunk (`t`).
 */
export function pineRows(height: number): string[] {
  const boughs = height - 2;
  const reach = Math.max(...Array.from({ length: boughs }, (_, row) => pineHalfWidth(row)));
  return Array.from({ length: height }, (_, row) => {
    if (row >= boughs) return `${'.'.repeat(reach)}t${'.'.repeat(reach)}`;
    const half = pineHalfWidth(row);
    const above = row === 0 ? -1 : pineHalfWidth(row - 1);
    let line = '';
    for (let x = -reach; x <= reach; x += 1) {
      const side = Math.abs(x);
      if (side > half) line += '.';
      else if (side > above) line += 'w';
      else line += x > 0 || side === half ? 'q' : 'p';
    }
    return line;
  });
}

/** The same pine far away: one halftone dot per pixel, in CSS px. */
export function pineDots(height: number): SkyDot[] {
  return pineRows(height).flatMap((row, y) =>
    [...row].flatMap((pixel, x) => (pixel === '.' ? [] : [{ x: x * SKY_GRID, y: y * SKY_GRID }])),
  );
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
  height: number;
  far: boolean;
  /** Left out of a narrow sky, where the pines would stand on each other. */
  wide: boolean;
}

// Tall at the edges and low under each planet, so the two frame the sky and Nino's path.
const PINES: readonly WinterPine[] = [
  { x: '8%', height: 21, far: true, wide: true },
  { x: '18%', height: 17, far: true, wide: true },
  { x: '27%', height: 14, far: true, wide: false },
  { x: '39%', height: 11, far: true, wide: true },
  { x: '62%', height: 11, far: true, wide: true },
  { x: '71%', height: 15, far: true, wide: false },
  { x: '81%', height: 17, far: true, wide: true },
  { x: '91%', height: 22, far: true, wide: true },
  { x: '3%', height: 34, far: false, wide: false },
  { x: '12%', height: 22, far: false, wide: true },
  { x: '22%', height: 26, far: false, wide: true },
  { x: '76%', height: 24, far: false, wide: true },
  { x: '86%', height: 20, far: false, wide: true },
  { x: '96%', height: 36, far: false, wide: false },
];

const PINE_SCALE: Record<I9kComponentSize, number> = { sm: 0.7, md: 1, lg: 1.3 };

/** The pines for a sky of this height, far ones first, so the near ones stand in front. */
export function winterPines(size: I9kComponentSize): WinterPine[] {
  return PINES.map((pine) => ({ ...pine, height: Math.round(pine.height * PINE_SCALE[size]) }));
}
