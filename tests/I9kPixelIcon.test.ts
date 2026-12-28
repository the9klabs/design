import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import I9kPixelIcon from '../src/components/I9kPixelIcon.vue';
import { I9K_PIXEL_ICONS } from '../src/icons/pixelIcons';
import { I9K_PIXEL_ICON_NAMES } from '../src/types/icons';

describe('I9kPixelIcon', () => {
  it.each(I9K_PIXEL_ICON_NAMES)('draws %s as a sharp, decorative 24px image', (name) => {
    const icon = mount(I9kPixelIcon, { props: { name } }).get('svg');

    expect(icon.attributes()).toMatchObject({
      viewBox: '0 0 12 12',
      width: '24',
      height: '24',
      'shape-rendering': 'crispEdges',
      'aria-hidden': 'true',
      focusable: 'false',
    });
    expect(icon.findAll('path').length).toBeGreaterThan(0);
    expect(icon.html()).not.toContain('style=');
  });

  it.each(Object.entries(I9K_PIXEL_ICONS))('keeps %s on the 12 by 12 grid', (_name, grid) => {
    expect(grid).toHaveLength(12);
    for (const row of grid) expect(row).toMatch(/^[.oldwk]{12}$/);
  });

  it('covers every pixel of the grid once, in its own ink', () => {
    const wrapper = mount(I9kPixelIcon, { props: { name: 'lock' } });
    const area = (ink: string) =>
      [
        ...wrapper
          .get(`[data-ink="${ink}"]`)
          .attributes('d')!
          .matchAll(/h(\d+)v1/g),
      ].reduce((total, run) => total + Number(run[1]), 0);
    const pixels = (ink: string) => I9K_PIXEL_ICONS.lock.join('').split(ink).length - 1;

    for (const ink of ['o', 'l', 'd', 'k']) expect(area(ink)).toBe(pixels(ink));
    expect(wrapper.find('[data-ink="w"]').exists()).toBe(false);
  });

  it('is orange unless told otherwise', () => {
    expect(mount(I9kPixelIcon, { props: { name: 'file' } }).classes()).toContain(
      'i9k-pixel-icon--accent',
    );
    for (const tone of ['primary', 'neutral'] as const) {
      expect(mount(I9kPixelIcon, { props: { name: 'file', tone } }).classes()).toContain(
        `i9k-pixel-icon--${tone}`,
      );
    }
  });
});
