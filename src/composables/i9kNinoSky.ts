import type {
  I9kComponentSize,
  I9kNinoExpression,
  I9kNinoLook,
  I9kNinoSkyTheme,
} from '../types/components';

/** Everything in the sky sits on a 4 CSS px grid: the dotted-pixel look. */
export const SKY_GRID = 4;
/** About one star per this many CSS px² of sky. */
export const SKY_AREA_PER_STAR = 900;
/**
 * The star field is one tile repeated from the sky's top-left corner, so where
 * a star sits never depends on the size of the box. That lets the server paint
 * the same stars the canvas later draws.
 */
export const SKY_TILE_WIDTH = 960;
export const SKY_TILE_HEIGHT = 480;

/** `near` is a petal, firefly or leaf, which only skyStars() makes out of a faint star. */
export type SkyTone = 'faint' | 'near' | 'warm' | 'cool';

export interface SkyStar {
  x: number;
  y: number;
  tone: SkyTone;
  /** One twinkle, in milliseconds. */
  period: number;
  /** Where in its twinkle the star starts, 0..1. */
  phase: number;
}

export interface SkyDot {
  x: number;
  y: number;
}

/** mulberry32: small, fast and seeded, so one box always gets one sky. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSkyTile(seed = 9): SkyStar[] {
  const columns = SKY_TILE_WIDTH / SKY_GRID;
  const rows = SKY_TILE_HEIGHT / SKY_GRID;
  const count = Math.floor((SKY_TILE_WIDTH * SKY_TILE_HEIGHT) / SKY_AREA_PER_STAR);
  const random = createRandom(seed);
  const stars: SkyStar[] = [];
  for (let index = 0; index < count; index += 1) {
    const x = Math.floor(random() * columns) * SKY_GRID;
    const y = Math.floor(random() * rows) * SKY_GRID;
    const pick = random();
    const tone: SkyTone = pick < 0.1 ? 'warm' : pick < 0.2 ? 'cool' : 'faint';
    stars.push({ x, y, tone, period: 2000 + random() * 4000, phase: random() });
  }
  return stars;
}

export const SKY_TILE_STARS: readonly SkyStar[] = createSkyTile();

const SKY_NEAR_STARS: readonly SkyStar[] = SKY_TILE_STARS.map((star, index) =>
  star.tone === 'faint' && index % 5 === 0 ? { ...star, tone: 'near' } : star,
);

/** The tile's stars under a theme: in three of them, one faint star in five is a near one. */
export function skyStars(theme: I9kNinoSkyTheme): readonly SkyStar[] {
  return theme === 'spring' || theme === 'summer' || theme === 'autumn'
    ? SKY_NEAR_STARS
    : SKY_TILE_STARS;
}

/**
 * How much slower one copy of the tile twinkles than the first, so repeated
 * tiles start in step (the server paints time 0) and drift apart after.
 */
export function tilePeriodFactor(column: number, row: number): number {
  if (column === 0 && row === 0) return 1;
  // Seven steps of 0.05 between 1 and 1.3; the pairing walks columns by 3 so
  // neighbours on a row never share a step.
  const step = (((column * 3 + row * 5) % 7) + 7) % 7;
  return 1 + step * 0.05;
}

/** A star's side in CSS px: faint stars are the smallest dot, near ones the largest. */
export function skyStarSize(tone: SkyTone): number {
  if (tone === 'near') return SKY_GRID;
  return tone === 'faint' ? SKY_GRID / 2 : (SKY_GRID * 3) / 4;
}

export interface SkyPath {
  tone: SkyTone;
  opacity: number;
  /** One stroked line per square: `M x y h size` drawn `size` thick is a size × size square at (x, y - size / 2). */
  d: string;
}

/**
 * The tile's stars as a few SVG paths, one per tone and brightness, for the
 * sky the server paints. Each star sits at its first-frame brightness (time 0,
 * what the canvas draws first), rounded to the nearest 1 / steps so the stars
 * fall into a handful of paths.
 */
export function skyTilePaths(stars: readonly SkyStar[], steps = 16): SkyPath[] {
  const groups = new Map<string, SkyPath>();
  for (const star of stars) {
    const alpha = starAlpha(star, 0) * (star.tone === 'faint' ? 0.45 : 1);
    const opacity = Math.round(alpha * steps) / steps;
    const key = `${star.tone}:${opacity}`;
    const path = groups.get(key) ?? { tone: star.tone, opacity, d: '' };
    const size = skyStarSize(star.tone);
    path.d += `M${star.x} ${star.y + size / 2}h${size}`;
    groups.set(key, path);
  }
  return [...groups.values()];
}

/**
 * A planet's dots as one SVG path: each row of neighbouring dots becomes a
 * single line, which the caller strokes 2px thick and dashes 2 on, 2 off, so it
 * paints the same 2px dots on the 4px grid in far fewer bytes.
 */
export function skyDotsPath(dots: readonly SkyDot[]): string {
  const size = SKY_GRID / 2;
  const rows = new Map<number, number[]>();
  for (const dot of dots) rows.set(dot.y, [...(rows.get(dot.y) ?? []), dot.x]);
  let d = '';
  for (const [y, xs] of [...rows].sort(([a], [b]) => a - b)) {
    xs.sort((a, b) => a - b);
    let start = xs[0];
    let end = start;
    const flush = () => {
      d += `M${start} ${y + size / 2}h${end - start + size}`;
    };
    for (const x of xs.slice(1)) {
      if (x === end + SKY_GRID) {
        end = x;
      } else {
        flush();
        start = x;
        end = x;
      }
    }
    flush();
  }
  return d;
}

export function starAlpha(star: SkyStar, timeMs: number, periodScale = 1): number {
  const wave =
    0.5 + 0.5 * Math.sin(2 * Math.PI * (timeMs / (star.period * periodScale) + star.phase));
  return 0.15 + 0.85 * wave;
}

/**
 * Where a star has fallen to as a snowflake: down at a speed of its own, with a
 * slight sway. It wraps within its tile, and the tile repeats, so the snow has
 * no seam; at time 0 it is where the star is, as the server paints it.
 */
export function snowfallAt(star: SkyStar, timeMs: number): SkyDot {
  const speed = 80 / star.period;
  return {
    x: star.x + Math.round(4 * Math.sin((2 * Math.PI * timeMs) / (star.period * 2))),
    y: Math.round(star.y + speed * timeMs) % SKY_TILE_HEIGHT,
  };
}

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** A petal: slower than snow, on a wide sway. It wraps like the snow, both ways. */
export function petalAt(star: SkyStar, timeMs: number): SkyDot {
  const sway = 26 * Math.sin((2 * Math.PI * timeMs) / (star.period * 2.5));
  return {
    x: wrap(Math.round(star.x + sway), SKY_TILE_WIDTH),
    y: wrap(Math.round(star.y + (50 / star.period) * timeMs), SKY_TILE_HEIGHT),
  };
}

/** A leaf: blown sideways about as fast as it falls, in gusts. */
export function leafAt(star: SkyStar, timeMs: number): SkyDot {
  const gust = 14 * Math.sin((2 * Math.PI * timeMs) / (star.period * 1.5));
  return {
    x: wrap(Math.round(star.x + (70 / star.period) * timeMs + gust), SKY_TILE_WIDTH),
    y: wrap(Math.round(star.y + (75 / star.period) * timeMs), SKY_TILE_HEIGHT),
  };
}

/** A firefly: it wanders around where the star was and never leaves. */
export function fireflyAt(star: SkyStar, timeMs: number): SkyDot {
  const turn = (periods: number) => Math.sin((2 * Math.PI * timeMs) / (star.period * periods));
  return {
    x: star.x + Math.round(22 * turn(3.1) + 8 * turn(1.3)),
    y: star.y + Math.round(14 * turn(2.3)),
  };
}

/** How each theme moves its stars. Every path starts at the star, where the server paints it. */
export const STAR_MOTION: Record<
  I9kNinoSkyTheme,
  Partial<Record<SkyTone, (star: SkyStar, timeMs: number) => SkyDot>>
> = {
  night: {},
  winter: { faint: snowfallAt },
  spring: { faint: petalAt, near: petalAt },
  summer: { near: fireflyAt },
  autumn: { faint: leafAt, near: leafAt },
  ramadan: {},
};

/**
 * Planet radii per sky height. They are fixed rather than measured, so the
 * server paints the planets at the size the canvas draws them; the values keep
 * the sizes each preset height had when they were measured.
 */
export const SKY_PLANET_RADII: Record<I9kComponentSize, { crescent: number; ringed: number }> = {
  sm: { crescent: 34.56, ringed: 26.88 },
  md: { crescent: 48, ringed: 36 },
  lg: { crescent: 48, ringed: 36 },
};

export type SkyPlanet = 'crescent' | 'ringed';

const OVER_LAND: Record<SkyPlanet, SkyDot> = {
  crescent: { x: 0.14, y: 0.32 },
  ringed: { x: 0.84, y: 0.3 },
};

/**
 * Each planet's centre, as a share of the sky from its start edge and its top.
 * The stylesheet places the server's planets at the same shares. A theme with
 * land lifts the ringed planet clear of it.
 */
export const SKY_PLANET_SPOTS: Record<I9kNinoSkyTheme, Record<SkyPlanet, SkyDot>> = {
  night: { crescent: { x: 0.14, y: 0.32 }, ringed: { x: 0.84, y: 0.72 } },
  winter: OVER_LAND,
  spring: OVER_LAND,
  summer: OVER_LAND,
  autumn: OVER_LAND,
  ramadan: OVER_LAND,
};

/** How strongly a planet's dots are painted: Ramadan's crescent is the brightest thing in its sky. */
export function planetAlpha(kind: SkyPlanet, theme: I9kNinoSkyTheme): number {
  return kind === 'crescent' && theme === 'ramadan' ? 0.95 : 0.34;
}

/** Half the size of a box, centred on the planet, that holds every one of its dots. */
export function planetReach(kind: SkyPlanet, radius: number): number {
  return Math.ceil(kind === 'ringed' ? radius * 1.9 : radius) + SKY_GRID;
}

/**
 * A planet as halftone dots around its own centre (0, 0): one small dot per
 * grid cell inside its disc, so it reads as dotted, never solid. The crescent
 * is the disc minus a second disc shifted toward its centre; the ringed planet
 * adds a flat ellipse of dots.
 */
export function planetDots(kind: SkyPlanet, radius: number): SkyDot[] {
  const dots: SkyDot[] = [];
  const step = SKY_GRID;
  const reach = kind === 'ringed' ? radius * 1.9 : radius;
  const first = Math.ceil(-reach / step) * step;
  for (let y = first; y <= reach; y += step) {
    for (let x = first; x <= reach; x += step) {
      const inDisc = x * x + y * y <= radius * radius;
      if (kind === 'crescent') {
        const sx = x - radius * 0.45;
        const sy = y + radius * 0.15;
        if (inDisc && sx * sx + sy * sy > radius * radius * 0.8) dots.push({ x, y });
      } else {
        const ring = (x / (radius * 1.9)) ** 2 + (y / (radius * 0.45)) ** 2;
        const onRing = ring <= 1 && ring >= 0.6 && !(y < 0 && inDisc);
        if (inDisc || onRing) dots.push({ x, y });
      }
    }
  }
  return dots;
}

/**
 * Which way Nino looks for a pointer offset from his centre. start and end are
 * reading-direction (I9kNino mirrors them on an Arabic page), so a pointer on
 * the physical right is `end` in English and `start` in Arabic.
 */
export function lookToward(dx: number, dy: number, rtl: boolean, deadZone = 24): I9kNinoLook {
  if (Math.hypot(dx, dy) < deadZone) return 'center';
  if (Math.abs(dy) > Math.abs(dx)) return dy < 0 ? 'up' : 'down';
  const right = dx > 0;
  return right !== rtl ? 'end' : 'start';
}

export const BOOP_CYCLE: readonly I9kNinoExpression[] = [
  'happy',
  'surprised',
  'thinking',
  'eyes-closed',
  'worried',
];

export function boopExpression(count: number): I9kNinoExpression {
  return BOOP_CYCLE[count % BOOP_CYCLE.length];
}

/**
 * Nino's offset from the centre of the sky: a slow Lissajous figure inside the
 * middle 60% of the width, a vertical swing that keeps him inside the box, and
 * a small tilt.
 */
export function driftAt(
  timeMs: number,
  width: number,
  height: number,
  ninoSize: number,
): { x: number; y: number; tilt: number } {
  const turn = (period: number) => Math.sin((2 * Math.PI * timeMs) / period);
  const room = Math.max(0, (height - ninoSize) / 2);
  return {
    x: width * 0.3 * turn(23000),
    y: room * 0.7 * turn(9000),
    tilt: 6 * turn(5000),
  };
}

export interface Sparkle {
  x: number;
  y: number;
  /** CSS px per millisecond. */
  vx: number;
  vy: number;
  tone: 'warm' | 'cool';
}

export function createSparkles(cx: number, cy: number, seed: number, count = 12): Sparkle[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, (_, index) => {
    const angle = (2 * Math.PI * index) / count + random() * 0.4;
    const speed = 0.06 + random() * 0.08;
    return {
      x: cx,
      y: cy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      tone: index % 2 === 0 ? 'warm' : 'cool',
    };
  });
}

/** Pointer travel, in CSS px, that turns a press on Nino into a drag. */
export const DRAG_THRESHOLD = 4;
/** How far back, in ms, the release velocity looks at the pointer. */
export const THROW_WINDOW_MS = 80;
/** The fastest throw, in CSS px per ms. */
export const MAX_THROW_SPEED = 3;
/** Air drag's time constant: a throw keeps about a third of its speed after this many ms. */
export const AIR_DRAG_MS = 700;
/** The share of his speed across a window edge that a bounce keeps. */
export const BOUNCE = 0.7;
/** Below this speed, in CSS px per ms, a throw is over. */
export const SETTLE_SPEED = 0.05;
/** The time constant of the home offset after he lands in the sky. */
export const HOME_DECAY_MS = 1000;
/** The swoop back into the sky after he comes to rest above it. */
export const RETURN_MS = 300;
/** How long the dizzy face stays once he is back. */
export const DIZZY_FACE_MS = 1500;

export interface Point {
  x: number;
  y: number;
}

/** Nino in flight: his top-left corner in window px, and his velocity in px per ms. */
export interface NinoBody extends Point {
  vx: number;
  vy: number;
}

/** The room his top-left corner has: the window less his own size. */
export interface NinoBounds {
  width: number;
  height: number;
}

export interface PointerSample extends Point {
  /** performance.now(), in ms. */
  t: number;
}

export function clampPoint(point: Point, bounds: NinoBounds): Point {
  return {
    x: Math.min(Math.max(point.x, 0), Math.max(bounds.width, 0)),
    y: Math.min(Math.max(point.y, 0), Math.max(bounds.height, 0)),
  };
}

/** The samples still inside the throw window at `now`. */
export function recentSamples(samples: PointerSample[], now: number): PointerSample[] {
  return samples.filter((sample) => now - sample.t <= THROW_WINDOW_MS);
}

/**
 * The throw: how far the pointer moved across the last THROW_WINDOW_MS, over
 * how long it took, capped at maxSpeed. A pointer that stopped before letting
 * go leaves fewer than two recent samples, so it throws nothing.
 */
export function releaseVelocity(
  samples: PointerSample[],
  now: number,
  maxSpeed = MAX_THROW_SPEED,
): { vx: number; vy: number } {
  const recent = recentSamples(samples, now);
  if (recent.length < 2) return { vx: 0, vy: 0 };
  const first = recent[0];
  const last = recent[recent.length - 1];
  const span = last.t - first.t;
  if (span <= 0) return { vx: 0, vy: 0 };
  const vx = (last.x - first.x) / span;
  const vy = (last.y - first.y) / span;
  const speed = Math.hypot(vx, vy);
  const scale = speed > maxSpeed ? maxSpeed / speed : 1;
  return { vx: vx * scale, vy: vy * scale };
}

/**
 * One step of flight in space: no gravity, exponential air drag, and a bounce
 * off each window edge that reverses the speed across it and keeps BOUNCE of
 * it. A body the window shrank past is put back on the edge, moving inward.
 */
export function stepBody(body: NinoBody, dtMs: number, bounds: NinoBounds): NinoBody {
  const drag = Math.exp(-dtMs / AIR_DRAG_MS);
  let vx = body.vx * drag;
  let vy = body.vy * drag;
  let x = body.x + vx * dtMs;
  let y = body.y + vy * dtMs;
  const maxX = Math.max(bounds.width, 0);
  const maxY = Math.max(bounds.height, 0);
  if (x < 0) {
    x = 0;
    vx = Math.abs(vx) * BOUNCE;
  } else if (x > maxX) {
    x = maxX;
    vx = -Math.abs(vx) * BOUNCE;
  }
  if (y < 0) {
    y = 0;
    vy = Math.abs(vy) * BOUNCE;
  } else if (y > maxY) {
    y = maxY;
    vy = -Math.abs(vy) * BOUNCE;
  }
  return { x, y, vx, vy };
}

export function isSettled(body: NinoBody, threshold = SETTLE_SPEED): boolean {
  return Math.hypot(body.vx, body.vy) < threshold;
}

/** Where he stopped against his drift path, fading so he eases back onto it. */
export function homeOffsetAt(start: Point, elapsedMs: number): Point {
  const left = Math.exp(-Math.max(elapsedMs, 0) / HOME_DECAY_MS);
  return { x: start.x * left, y: start.y * left };
}

export function easeOutCubic(progress: number): number {
  const clamped = Math.min(Math.max(progress, 0), 1);
  return 1 - (1 - clamped) ** 3;
}
