import { flushPromises, mount } from '@vue/test-utils';
import { renderToString } from '@vue/server-renderer';
import { computeAccessibleName } from 'dom-accessibility-api';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSSRApp, h, nextTick } from 'vue';

import I9kNinoSky from '../src/components/I9kNinoSky.vue';
import {
  DIZZY_FACE_MS,
  SKY_PLANET_RADII,
  SKY_PLANET_SPOTS,
  SKY_TILE_STARS,
  SKY_TILE_HEIGHT,
  SKY_TILE_WIDTH,
  STAR_MOTION,
  fireflyAt,
  planetDots,
  skyStars,
  snowfallAt,
  starAlpha,
} from '../src/composables/i9kNinoSky';
import { ninoSkyLand, pineRows, pixelPaths } from '../src/utils/ninoSkyLand';
import { NINO_BEAT } from '../src/data/nino';
import { I9kNinoSkyEntry } from '../showcase/registry/I9kNinoSky';

function stubMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduce && query.includes('reduce'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

beforeEach(() => {
  vi.useFakeTimers();
  stubMotion(false);
  // jsdom has no 2D canvas; the component must cope.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const nino = (wrapper: ReturnType<typeof mount>) => wrapper.get('svg.i9k-nino');

interface Drawn {
  x: number;
  y: number;
  size: number;
  alpha: number;
}

/** A 2D context that records every square it fills, with the alpha it was filled at. */
function recordDrawing(width: number, height: number) {
  const drawn: Drawn[] = [];
  const context = {
    setTransform: vi.fn(),
    clearRect: () => drawn.splice(0),
    fillRect(x: number, y: number, size: number) {
      drawn.push({ x, y, size, alpha: context.globalAlpha });
    },
    globalAlpha: 1,
    fillStyle: '',
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(height);
  return drawn;
}

/** The tile's first star that a sky of this height shows. */
const visibleStar = (height: number) => SKY_TILE_STARS.find((star) => star.y < height)!;

const at = (drawn: Drawn[], x: number, y: number) =>
  drawn.filter((square) => square.x === x && square.y === y);

describe('I9kNinoSky', () => {
  it('names the boop button and keeps the sky and Nino out of the accessibility tree', () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Say hi to Nino' } });
    const button = wrapper.get('button');

    expect(computeAccessibleName(button.element)).toBe('Say hi to Nino');
    expect(button.attributes('type')).toBe('button');
    expect(wrapper.get('canvas').attributes('aria-hidden')).toBe('true');
    expect(nino(wrapper).attributes('aria-hidden')).toBe('true');
  });

  it('changes Nino’s face on each boop, emits it, and settles back to idle', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Say hi to Nino' } });

    // Nino swaps each face in behind his mood beat, so it shows a beat later.
    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('boop')).toEqual([['happy']]);
    await vi.advanceTimersByTimeAsync(NINO_BEAT.duration);
    expect(nino(wrapper).classes()).toContain('i9k-nino--happy');

    await wrapper.get('button').trigger('click');
    expect(wrapper.emitted('boop')?.[1]).toEqual(['surprised']);

    await vi.advanceTimersByTimeAsync(1500 + NINO_BEAT.duration);
    expect(nino(wrapper).classes()).toContain('i9k-nino--idle');
  });

  it('turns Nino’s eyes toward the pointer and back after two seconds', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Say hi to Nino' } });

    wrapper.element.dispatchEvent(new MouseEvent('pointermove', { clientX: 400, clientY: 0 }));
    await wrapper.vm.$nextTick();
    expect(nino(wrapper).classes()).toContain('i9k-nino--look-end');

    await vi.advanceTimersByTimeAsync(2000);
    expect(nino(wrapper).classes()).toContain('i9k-nino--look-center');
  });

  it('ignores touch pointers for the eyes', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Say hi to Nino' } });
    const event = new MouseEvent('pointermove', { clientX: 400, clientY: 0 });
    Object.defineProperty(event, 'pointerType', { value: 'touch' });
    wrapper.element.dispatchEvent(event);
    await wrapper.vm.$nextTick();

    expect(nino(wrapper).classes()).toContain('i9k-nino--look-center');
  });

  it('runs an animation loop only when motion is allowed', () => {
    const frame = vi.fn(() => 1);
    vi.stubGlobal('requestAnimationFrame', frame);
    vi.stubGlobal('cancelAnimationFrame', vi.fn());

    mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    expect(frame).not.toHaveBeenCalled();

    stubMotion(true);
    mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    expect(frame).not.toHaveBeenCalled();

    stubMotion(false);
    mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    expect(frame).toHaveBeenCalled();
  });

  it('stops every timer and frame when it unmounts', async () => {
    const cancel = vi.fn();
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 7),
    );
    vi.stubGlobal('cancelAnimationFrame', cancel);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    await wrapper.get('button').trigger('click');

    wrapper.unmount();
    expect(cancel).toHaveBeenCalledWith(7);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('spins Nino again when a boop lands while he is still spinning', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    const button = wrapper.get('button');
    await button.trigger('click');
    await flushPromises();

    const spinChanges: string[] = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        spinChanges.push((record.target as Element).className);
      }
    });
    observer.observe(button.element, { attributes: true, attributeFilter: ['class'] });
    await button.trigger('click');
    await flushPromises();
    observer.disconnect();

    // The spin class must come off and go back on, or the animation never restarts.
    expect(spinChanges.some((name) => !name.includes('i9k-nino-sky__nino--spin'))).toBe(true);
    expect(button.classes()).toContain('i9k-nino-sky__nino--spin');
  });

  it('starts and stops its loop when `animated` changes', async () => {
    const frame = vi.fn(() => 3);
    const cancel = vi.fn();
    vi.stubGlobal('requestAnimationFrame', frame);
    vi.stubGlobal('cancelAnimationFrame', cancel);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    expect(frame).not.toHaveBeenCalled();

    await wrapper.setProps({ animated: true });
    expect(frame).toHaveBeenCalled();

    await wrapper.setProps({ animated: false });
    expect(cancel).toHaveBeenCalledWith(3);
  });

  it('starts Nino’s drift from the centre, however long the page has been open', () => {
    const callbacks: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callbacks.push(callback);
      return callbacks.length;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(288);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });

    // The first frame arrives long after the page loaded.
    callbacks.shift()?.(123_457);
    const flight = wrapper.get('.i9k-nino-sky__flight').element as HTMLElement;

    expect(flight.style.transform).toBe('translate(0.0px, 0.0px) rotate(0.00deg)');
  });

  it('redraws a still sky in the new colours when the page theme changes', async () => {
    const fillRect = vi.fn();
    const context = {
      setTransform: vi.fn(),
      clearRect: vi.fn(),
      fillRect,
      globalAlpha: 1,
      fillStyle: '',
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(192);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    expect(fillRect).toHaveBeenCalled();
    fillRect.mockClear();

    const html = document.documentElement;
    const previous = html.className;
    html.className = 'light';
    await flushPromises();
    html.className = previous;
    wrapper.unmount();

    expect(fillRect).toHaveBeenCalled();
  });

  it('tiles the stars across a very wide sky', () => {
    const drawn = recordDrawing(3000, 288);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    const first = visibleStar(288);

    for (const column of [0, 1, 2]) {
      expect(at(drawn, first.x + column * SKY_TILE_WIDTH, first.y)).not.toHaveLength(0);
    }
    expect(drawn.some((square) => square.x >= 2 * SKY_TILE_WIDTH)).toBe(true);
    wrapper.unmount();
  });

  it.each([
    ['animated is false', false, false],
    ['the visitor prefers reduced motion', true, true],
  ])('freezes a still sky at its first frame when %s', (_, reduce, animated) => {
    stubMotion(reduce);
    const drawn = recordDrawing(800, 288);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated } });
    const first = visibleStar(288);
    const expected = starAlpha(first, 0) * (first.tone === 'faint' ? 0.45 : 1);

    const [square] = at(drawn, first.x, first.y);
    expect(square.alpha).toBeCloseTo(expected, 6);
    wrapper.unmount();
  });

  /** The planet squares a sky would draw: every dot shifted to its planet's centre. */
  function expectedPlanets(width: number, height: number, rtl: boolean) {
    const start = (share: number) => Math.round(width * (rtl ? 1 - share : share));
    const { crescent, ringed } = SKY_PLANET_RADII.md;
    const shift = (dots: { x: number; y: number }[], cx: number, cy: number) =>
      dots.map((dot) => `${dot.x + cx},${dot.y + cy}`);
    return [
      ...shift(planetDots('crescent', crescent), start(0.14), Math.round(height * 0.32)),
      ...shift(planetDots('ringed', ringed), start(0.84), Math.round(height * 0.72)),
    ].sort();
  }

  const planetSquares = (drawn: Drawn[]) =>
    drawn
      .filter((square) => square.alpha === 0.34)
      .map((square) => `${square.x},${square.y}`)
      .sort();

  it('sizes the planets by height, not by the measured box', () => {
    const drawn = recordDrawing(1000, 500);
    const wrapper = mount(I9kNinoSky, {
      props: { boopLabel: 'Hi', height: 'md', animated: false },
    });

    expect(planetSquares(drawn)).toEqual(expectedPlanets(1000, 500, false));
    wrapper.unmount();
  });

  it('swaps the planets’ sides on an Arabic page', () => {
    const drawn = recordDrawing(1000, 500);
    const real = window.getComputedStyle.bind(window);
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      const style = real(element, pseudo);
      return new Proxy(style, {
        get: (target, key) => {
          if (key === 'direction') return 'rtl';
          const value = Reflect.get(target, key);
          return typeof value === 'function' ? value.bind(target) : value;
        },
      });
    });
    const wrapper = mount(I9kNinoSky, {
      props: { boopLabel: 'Hi', height: 'md', animated: false },
    });

    expect(planetSquares(drawn)).toEqual(expectedPlanets(1000, 500, true));
    wrapper.unmount();
  });

  // A strict Content-Security-Policy (`style-src 'self'`) drops inline style
  // attributes, so nothing the server renders may carry one.
  it.each(['sm', 'md', 'lg'] as const)(
    'renders %s on the server without a style attribute',
    async (height) => {
      const html = await renderToString(
        createSSRApp({ render: () => h(I9kNinoSky, { boopLabel: 'Hi', height }) }),
      );

      expect(html).toContain('<canvas');
      expect(html).not.toMatch(/\sstyle=/);
    },
  );

  const serverSky = (...heights: ('sm' | 'md' | 'lg')[]) =>
    renderToString(
      createSSRApp({
        render: () => heights.map((height) => h(I9kNinoSky, { boopLabel: 'Hi', height })),
      }),
    );

  it.each(['sm', 'md', 'lg'] as const)('paints the %s sky itself on the server', async (height) => {
    const html = await serverSky(height);

    expect(html).toContain('<pattern');
    expect(html).toMatch(/fill="url\(#[^"]+\)"/);
    expect(html).toContain('i9k-nino-sky__planet--crescent');
    expect(html).toContain('i9k-nino-sky__planet--ringed');
  });

  it('keeps the server-painted sky under 10 KB', async () => {
    const html = await serverSky('md');
    const start = html.indexOf('<div class="i9k-nino-sky__rest"');
    const rest = html.slice(start, html.indexOf('</div>', start) + '</div>'.length);

    expect(start).toBeGreaterThan(-1);
    expect(rest.length).toBeLessThan(10_000);
  });

  it('gives two skies on one page their own star patterns', async () => {
    const html = await serverSky('sm', 'md');
    const ids = [...html.matchAll(/<pattern[^>]* id="([^"]+)"/g)].map(([, id]) => id);
    const fills = [...html.matchAll(/fill="url\(#([^"]+)\)"/g)].map(([, id]) => id);

    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    expect(fills).toEqual(ids);
  });

  it('hydrates the server sky without a mismatch', async () => {
    const render = () => h(I9kNinoSky, { boopLabel: 'Hi', height: 'md' });
    const container = document.createElement('div');
    container.innerHTML = await renderToString(createSSRApp({ render }));
    document.body.append(container);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    const app = createSSRApp({ render });
    app.mount(container);
    await nextTick();

    const logged = [...warn.mock.calls, ...error.mock.calls].flat().join(' ');
    expect(logged).not.toMatch(/hydration/i);
    app.unmount();
    container.remove();
  });

  it('hands the sky over to the canvas once it has drawn', async () => {
    recordDrawing(800, 288);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    expect(wrapper.classes()).not.toContain('i9k-nino-sky--drawn');

    // An animated sky draws on its first animation frame.
    vi.advanceTimersByTime(100);
    await nextTick();

    expect(wrapper.classes()).toContain('i9k-nino-sky--drawn');
    wrapper.unmount();
  });

  it('brings the server sky back while the canvas has lost its context', async () => {
    const drawn = recordDrawing(800, 288);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    await nextTick();
    expect(wrapper.classes()).toContain('i9k-nino-sky--drawn');
    const canvas = wrapper.get('canvas').element;

    canvas.dispatchEvent(new Event('contextlost'));
    await nextTick();
    expect(wrapper.classes()).not.toContain('i9k-nino-sky--drawn');

    drawn.splice(0);
    canvas.dispatchEvent(new Event('contextrestored'));
    await nextTick();
    expect(drawn.length).toBeGreaterThan(0);
    expect(wrapper.classes()).toContain('i9k-nino-sky--drawn');
    wrapper.unmount();
  });

  it('tells agents the sky is painted on the server first', () => {
    expect(I9kNinoSkyEntry.agentPrompt).toMatch(/server/i);
    expect(I9kNinoSkyEntry.agentPrompt).not.toMatch(/the sky is a transparent <canvas>/);
  });

  it('keeps the server sky when there is no canvas to draw on', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    await nextTick();

    expect(wrapper.classes()).not.toContain('i9k-nino-sky--drawn');
    wrapper.unmount();
  });

  it('centres the server-painted planets on whole pixels, as the canvas does', () => {
    const source = readFileSync('src/components/I9kNinoSky.vue', 'utf8');

    for (const share of ['14%', '32%', '84%', '72%', '86%', '16%']) {
      expect(source).toContain(`round(${share}, 1px)`);
    }
  });

  it('swaps the server-painted planets’ sides on an Arabic page', () => {
    const source = readFileSync('src/components/I9kNinoSky.vue', 'utf8');

    expect(source).toMatch(/\.i9k-nino-sky__planet--crescent:dir\(rtl\)\s*\{/);
    expect(source).toMatch(/\.i9k-nino-sky__planet--ringed:dir\(rtl\)\s*\{/);
  });
});

/** A pointer event as jsdom can build one: a MouseEvent carrying the pointer fields. */
function pointer(
  type: string,
  x: number,
  y: number,
  init: { id?: number; button?: number; buttons?: number; primary?: boolean } = {},
) {
  const event = new MouseEvent(type, {
    clientX: x,
    clientY: y,
    button: init.button ?? 0,
    // A pressed mouse reports its button as held on every move.
    buttons: init.buttons ?? 1,
    bubbles: true,
  });
  Object.defineProperty(event, 'pointerId', { value: init.id ?? 1 });
  Object.defineProperty(event, 'isPrimary', { value: init.primary ?? true });
  Object.defineProperty(event, 'pointerType', { value: 'mouse' });
  return event;
}

function rect(left: number, top: number, width: number, height: number) {
  return {
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON: () => ({}),
  } as DOMRect;
}

type SkyWrapper = ReturnType<typeof mount>;

/** The sky on screen: 300px tall, its top edge 500px down a 1000px-wide window. */
function placeSky(wrapper: SkyWrapper) {
  vi.spyOn(wrapper.element as HTMLElement, 'getBoundingClientRect').mockReturnValue(
    rect(0, 500, 1000, 300),
  );
}

const flightOf = (wrapper: SkyWrapper) =>
  wrapper.get('.i9k-nino-sky__flight').element as HTMLElement;
const isAirborne = (wrapper: SkyWrapper) =>
  wrapper.get('.i9k-nino-sky__flight').classes().includes('i9k-nino-sky__flight--airborne');

async function press(wrapper: SkyWrapper, x: number, y: number, init = {}) {
  wrapper.get('button').element.dispatchEvent(pointer('pointerdown', x, y, init));
  await nextTick();
}

async function move(wrapper: SkyWrapper, x: number, y: number, init = {}) {
  wrapper.get('button').element.dispatchEvent(pointer('pointermove', x, y, init));
  await nextTick();
}

async function release(wrapper: SkyWrapper, x: number, y: number, init = {}) {
  wrapper.get('button').element.dispatchEvent(pointer('pointerup', x, y, init));
  await nextTick();
}

async function pointerClick(wrapper: SkyWrapper) {
  wrapper
    .get('button')
    .element.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
  await nextTick();
}

// jsdom lays Nino out at (0, 0) with no size, so pressing at (0, 0) grabs his
// top-left corner and his top-left then follows the pointer exactly.
describe('I9kNinoSky themes', () => {
  it('draws a pine with a point, a trunk and mirrored snowy boughs', () => {
    const rows = pineRows(9);
    expect(rows).toHaveLength(9);
    expect(rows[0].needles).toBe('^');
    expect(rows[8].needles).toBe('|');
    expect(rows.every((row) => row.snowStart.length === row.snowEnd.length)).toBe(true);
    expect(rows.some((row) => row.snowStart)).toBe(true);
  });

  const LAND_THEMES = ['winter', 'spring', 'summer', 'autumn', 'ramadan'] as const;

  it.each(LAND_THEMES)(
    'puts the %s land under the sky, and none under the night',
    async (theme) => {
      const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
      expect(wrapper.find('.i9k-nino-sky-land').exists()).toBe(false);

      await wrapper.setProps({ theme });
      expect(wrapper.get(`.i9k-nino-sky-land--${theme}`).attributes('aria-hidden')).toBe('true');
      expect(wrapper.findAll('button')).toHaveLength(1);

      await wrapper.setProps({ theme: 'night' });
      expect(wrapper.find('.i9k-nino-sky-land').exists()).toBe(false);
    },
  );

  it.each(LAND_THEMES)(
    'colours every tone the %s artwork uses, on dark and light pages',
    (theme) => {
      const css = readFileSync('src/components/I9kNinoSkyLand.vue', 'utf8');
      const land = ninoSkyLand(theme, 'md');
      const tones = new Set(
        [pixelPaths(land.ground), ...[...land.behind, ...land.front].map((piece) => piece.paths)]
          .flat()
          .map((path) => path.tone),
      );
      const [dark, light] = [
        `\n.i9k-nino-sky-land--${theme} {`,
        `.light .i9k-nino-sky-land--${theme}) {`,
      ]
        .map((selector) => css.slice(css.indexOf(selector)))
        .map((rule) => rule.slice(0, rule.indexOf('}')));

      for (const tone of tones) {
        const name = css.match(new RegExp(`__tone--${tone} \\{\\s*stroke: var\\((--[\\w-]+)`))?.[1];
        expect(name, `tone ${tone}`).toBeDefined();
        // The brand colours come from the page theme.
        if (!name!.startsWith('--i9k')) continue;
        expect(dark).toContain(`${name}:`);
        expect(light).toContain(`${name}:`);
      }
    },
  );

  it.each(LAND_THEMES)('draws the %s ground as a tile of even rows', (theme) => {
    const { ground } = ninoSkyLand(theme, 'md');
    expect(new Set(ground.map((row) => row.length)).size).toBe(1);
  });

  it('moves the ringed planet at once when a still sky changes theme', async () => {
    const drawn = recordDrawing(1000, 500);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    const lowest = () =>
      Math.max(...drawn.filter((square) => square.alpha === 0.34).map((square) => square.y));
    const night = lowest();

    await wrapper.setProps({ theme: 'winter' });
    expect(night - lowest()).toBeGreaterThan(100);
    wrapper.unmount();
  });

  it('places the server’s planets over a land where the canvas draws them', () => {
    const css = readFileSync('src/components/I9kNinoSky.vue', 'utf8');
    const { crescent, ringed } = SKY_PLANET_SPOTS.winter;

    expect(crescent).toEqual(SKY_PLANET_SPOTS.night.crescent);
    expect(css).toMatch(
      new RegExp(
        `:not\\(\\.i9k-nino-sky--night\\) \\.i9k-nino-sky__planet--ringed \\{\\s*top: ${ringed.y * 100}%`,
      ),
    );
    for (const theme of LAND_THEMES) {
      expect(SKY_PLANET_SPOTS[theme]).toEqual(SKY_PLANET_SPOTS.winter);
    }
  });

  it('lets the white stars fall as snow and keeps a still sky still', () => {
    const star = SKY_TILE_STARS.find((candidate) => candidate.tone === 'faint')!;
    expect(snowfallAt(star, 0)).toEqual({ x: star.x, y: star.y });

    const later = snowfallAt(star, 60_000);
    expect(later.y).not.toBe(star.y);
    expect(later.y).toBeLessThan(SKY_TILE_HEIGHT);
  });

  it.each(LAND_THEMES)('starts every %s star where the server paints it', (theme) => {
    for (const star of skyStars(theme)) {
      const move = STAR_MOTION[theme][star.tone];
      if (move) expect(move(star, 0)).toEqual({ x: star.x, y: star.y });
    }
  });

  it('keeps petals and leaves inside the tile, so they fall without a seam', () => {
    for (const theme of ['spring', 'autumn'] as const) {
      for (const star of skyStars(theme)) {
        const spot = STAR_MOTION[theme][star.tone]?.(star, 1_234_567);
        if (!spot) continue;
        expect(spot.x).toBeGreaterThanOrEqual(0);
        expect(spot.x).toBeLessThan(SKY_TILE_WIDTH);
        expect(spot.y).toBeGreaterThanOrEqual(0);
        expect(spot.y).toBeLessThan(SKY_TILE_HEIGHT);
      }
    }
  });

  it('lets a firefly wander but never leave its spot', () => {
    const firefly = skyStars('summer').find((star) => star.tone === 'near')!;
    const spots = Array.from({ length: 200 }, (_, step) => fireflyAt(firefly, step * 500));
    expect(new Set(spots.map((spot) => `${spot.x} ${spot.y}`)).size).toBeGreaterThan(20);
    for (const spot of spots) {
      expect(Math.hypot(spot.x - firefly.x, spot.y - firefly.y)).toBeLessThan(40);
    }
  });

  it('paints Ramadan’s crescent brighter than the other planet, on the server and the canvas', async () => {
    const drawn = recordDrawing(1000, 500);
    const wrapper = mount(I9kNinoSky, {
      props: { boopLabel: 'Hi', theme: 'ramadan', animated: false },
    });
    const bright = drawn.filter((square) => square.alpha === 0.95);
    expect(bright).toHaveLength(planetDots('crescent', SKY_PLANET_RADII.md.crescent).length);
    expect(Math.max(...bright.map((square) => square.x))).toBeLessThan(500);

    const alpha = (kind: string) =>
      wrapper.get(`.i9k-nino-sky__planet--${kind} path`).attributes('stroke-opacity');
    expect([alpha('crescent'), alpha('ringed')]).toEqual(['0.95', '0.34']);
    wrapper.unmount();
  });

  it.each(LAND_THEMES)(
    'server-renders the %s land without style attributes and hydrates it',
    async (theme) => {
      const render = () => h(I9kNinoSky, { boopLabel: 'Hi', theme });
      const html = await renderToString(createSSRApp({ render }));
      expect(html).toContain('i9k-nino-sky-land__scene');
      // 9k.school's own tests look for this one.
      expect(html).toContain(`i9k-nino-sky-${theme}__land`);
      expect(html).not.toMatch(/\sstyle=/);
      const land = html.slice(html.indexOf('<div class="i9k-nino-sky-land'));
      expect(land.length).toBeLessThan(24_000);

      const container = document.createElement('div');
      container.innerHTML = html;
      document.body.append(container);
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      const app = createSSRApp({ render });
      app.mount(container);
      await nextTick();

      expect([...warn.mock.calls, ...error.mock.calls].flat().join(' ')).not.toMatch(/hydration/i);
      app.unmount();
      container.remove();
    },
  );
});

describe('I9kNinoSky drag', () => {
  it('picks Nino up only once the pointer moves past the threshold', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await move(wrapper, 3, 0);
    expect(isAirborne(wrapper)).toBe(false);

    await move(wrapper, 30, 620);
    expect(isAirborne(wrapper)).toBe(true);
    expect(nino(wrapper).classes()).toContain('i9k-nino--surprised');
    expect(nino(wrapper).classes()).toContain('i9k-nino--look-center');
  });

  it('keeps him inside the window while he is dragged', async () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await move(wrapper, 5000, 5000);

    expect(flightOf(wrapper).style.transform).toBe(
      `translate(1000.0px, ${window.innerHeight}.0px) rotate(0.00deg)`,
    );
  });

  it('does not boop when a drag ends in a click', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await move(wrapper, 40, 650);
    await release(wrapper, 40, 650);
    await pointerClick(wrapper);

    expect(wrapper.emitted('boop')).toBeUndefined();
  });

  it('still boops on a tap', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await release(wrapper, 1, 1);
    await pointerClick(wrapper);

    expect(wrapper.emitted('boop')).toEqual([['happy']]);
  });

  it('boops from the keyboard right after a drag', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await move(wrapper, 40, 650);
    await release(wrapper, 40, 650);
    // Enter and Space fire a click with detail 0.
    await wrapper.get('button').trigger('click');

    expect(wrapper.emitted('boop')).toEqual([['happy']]);
  });

  it('sends Nino back and makes him dizzy when he is dropped above the sky', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await move(wrapper, 0, 100);
    await release(wrapper, 0, 100);

    expect(isAirborne(wrapper)).toBe(false);
    expect(flightOf(wrapper).style.transform).toBe('');
    expect(nino(wrapper).classes()).toContain('i9k-nino--dizzy');
    expect(wrapper.emitted('dizzy')).toEqual([[]]);

    await vi.advanceTimersByTimeAsync(DIZZY_FACE_MS);
    expect(nino(wrapper).classes()).toContain('i9k-nino--idle');
  });

  it('lets him settle without fuss when he is dropped inside the sky', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await move(wrapper, 0, 650);
    await release(wrapper, 0, 650);

    expect(isAirborne(wrapper)).toBe(false);
    expect(nino(wrapper).classes()).toContain('i9k-nino--idle');
    expect(wrapper.emitted('dizzy')).toBeUndefined();
  });

  it('ignores a right-click and a second finger', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0, { button: 2 });
    await move(wrapper, 300, 300);
    expect(isAirborne(wrapper)).toBe(false);

    await press(wrapper, 0, 0);
    await move(wrapper, 300, 300, { id: 2, primary: false });
    expect(isAirborne(wrapper)).toBe(false);
  });

  it('lands him when the drag is cancelled', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await move(wrapper, 40, 650);
    wrapper.get('button').element.dispatchEvent(pointer('pointercancel', 40, 650));
    await nextTick();

    expect(isAirborne(wrapper)).toBe(false);
  });

  it('lets go when a move arrives with no mouse button held', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi', animated: false } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await move(wrapper, 0, 650);
    expect(isAirborne(wrapper)).toBe(true);

    // The release happened in another window, so no pointerup ever came.
    await move(wrapper, 300, 650, { buttons: 0 });
    expect(isAirborne(wrapper)).toBe(false);
    await move(wrapper, 400, 700);
    expect(isAirborne(wrapper)).toBe(false);
  });

  it('lets go of every timer and frame when it unmounts mid-drag', async () => {
    const cancel = vi.fn();
    vi.stubGlobal(
      'requestAnimationFrame',
      vi.fn(() => 11),
    );
    vi.stubGlobal('cancelAnimationFrame', cancel);
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    placeSky(wrapper);

    await press(wrapper, 0, 0);
    await move(wrapper, 40, 650);
    wrapper.unmount();

    expect(cancel).toHaveBeenCalledWith(11);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('I9kNinoSky throw', () => {
  let frames: FrameRequestCallback[];
  let clock: number;

  beforeEach(() => {
    frames = [];
    clock = 0;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback);
      return frames.length;
    });
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
    vi.spyOn(performance, 'now').mockImplementation(() => clock);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1000);
  });

  /** Runs `count` animation frames, `ms` apart. */
  async function runFrames(count: number, ms = 16) {
    for (let index = 0; index < count; index += 1) {
      clock += ms;
      for (const callback of frames.splice(0)) callback(clock);
    }
    await nextTick();
  }

  const xOf = (wrapper: SkyWrapper) =>
    Number(/translate\((-?[\d.]+)px/.exec(flightOf(wrapper).style.transform)?.[1]);

  /** Nino drawn at (480, y) in the window, 0 × 0 as jsdom lays him out. */
  function placeNino(wrapper: SkyWrapper, y: number) {
    vi.spyOn(wrapper.get('button').element, 'getBoundingClientRect').mockReturnValue(
      rect(480, y, 0, 0),
    );
  }

  it('throws Nino the way the pointer moved, bounces him off the window edge, and lets him settle in the sky', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    placeSky(wrapper);
    placeNino(wrapper, 620);
    await runFrames(1);

    await press(wrapper, 480, 620);
    await move(wrapper, 490, 620);
    clock += 40;
    await move(wrapper, 690, 620);
    clock += 40;
    await move(wrapper, 890, 620);
    await release(wrapper, 890, 620);
    expect(isAirborne(wrapper)).toBe(true);

    const xs: number[] = [];
    for (let index = 0; index < 60; index += 1) {
      await runFrames(1);
      if (isAirborne(wrapper)) xs.push(xOf(wrapper));
    }
    expect(Math.max(...xs)).toBe(1000);
    expect(xs[xs.length - 1]).toBeLessThan(1000);

    await runFrames(400);
    expect(isAirborne(wrapper)).toBe(false);
    expect(nino(wrapper).classes()).not.toContain('i9k-nino--dizzy');
  });

  it('swoops back into the sky and gets dizzy when a throw comes to rest above it', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    placeSky(wrapper);
    placeNino(wrapper, 100);
    await runFrames(1);

    await press(wrapper, 480, 100);
    await move(wrapper, 490, 100);
    clock += 200;
    await release(wrapper, 490, 100);

    await runFrames(2);
    expect(isAirborne(wrapper)).toBe(true);

    await runFrames(25);
    expect(isAirborne(wrapper)).toBe(false);
    await vi.advanceTimersByTimeAsync(NINO_BEAT.duration);
    expect(nino(wrapper).classes()).toContain('i9k-nino--dizzy');
  });

  it('lands at once when motion is switched off mid-flight', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    placeSky(wrapper);
    placeNino(wrapper, 620);
    await runFrames(1);

    await press(wrapper, 480, 620);
    await move(wrapper, 490, 620);
    clock += 40;
    await move(wrapper, 690, 620);
    await release(wrapper, 690, 620);
    await runFrames(2);
    expect(isAirborne(wrapper)).toBe(true);

    await wrapper.setProps({ animated: false });
    expect(isAirborne(wrapper)).toBe(false);
    expect(flightOf(wrapper).style.transform).toBe('');
  });

  it('drifts on his usual path after motion goes off and on again', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    placeSky(wrapper);
    placeNino(wrapper, 620);
    await runFrames(1);

    // Dropped still, far from the sky's centre, so his home offset is large.
    await press(wrapper, 480, 620);
    await move(wrapper, 100, 700);
    clock += 200;
    await release(wrapper, 100, 700);
    await runFrames(3);
    expect(isAirborne(wrapper)).toBe(false);
    expect(xOf(wrapper)).toBeLessThan(-300);

    await wrapper.setProps({ animated: false });
    await wrapper.setProps({ animated: true });
    await runFrames(4);

    expect(Math.abs(xOf(wrapper))).toBeLessThan(50);
  });

  it('can be caught in mid-air and held still', async () => {
    const wrapper = mount(I9kNinoSky, { props: { boopLabel: 'Hi' } });
    placeSky(wrapper);
    placeNino(wrapper, 620);
    await runFrames(1);

    await press(wrapper, 480, 620);
    await move(wrapper, 490, 620);
    clock += 40;
    await move(wrapper, 690, 620);
    await release(wrapper, 690, 620);
    await runFrames(2);
    const caughtAt = xOf(wrapper);

    await press(wrapper, caughtAt, 620);
    await runFrames(5);
    expect(isAirborne(wrapper)).toBe(true);
    expect(xOf(wrapper)).toBe(caughtAt);

    await move(wrapper, caughtAt + 50, 620);
    expect(xOf(wrapper)).toBe(caughtAt + 50);
  });
});
