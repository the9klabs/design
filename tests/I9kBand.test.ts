import { renderToString } from '@vue/server-renderer';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createSSRApp } from 'vue';

import I9kBand from '../src/components/I9kBand.vue';

describe('I9kBand', () => {
  it('renders a div carrying only the band class around its content', () => {
    const wrapper = mount(I9kBand, { slots: { default: '<h2>Process</h2>' } });

    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.classes()).toEqual(['i9k-band']);
    expect(wrapper.get('h2').text()).toBe('Process');
  });

  it('renders the chosen root and forwards attributes to it', () => {
    const wrapper = mount(I9kBand, {
      props: { as: 'section' },
      attrs: { class: 'block', 'aria-labelledby': 'process-heading', id: 'process' },
    });

    expect(wrapper.element.tagName).toBe('SECTION');
    expect(wrapper.classes()).toEqual(expect.arrayContaining(['block', 'i9k-band']));
    expect(wrapper.attributes('aria-labelledby')).toBe('process-heading');
    expect(wrapper.attributes('id')).toBe('process');
    expect(wrapper.attributes('as')).toBeUndefined();
  });

  it('server-renders without an inline style', async () => {
    const html = await renderToString(
      createSSRApp({ components: { I9kBand }, template: '<I9kBand as="section">Body</I9kBand>' }),
    );

    expect(html).toContain('<section class="i9k-band"');
    expect(html).not.toContain('style=');
  });
});
