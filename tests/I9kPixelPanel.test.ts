import { renderToString } from '@vue/server-renderer';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createSSRApp } from 'vue';

import I9kPixelPanel from '../src/components/I9kPixelPanel.vue';

const part = (name: string) => `.i9k-pixel-panel__${name}`;

describe('I9kPixelPanel', () => {
  it('holds a bar with its action, then the body, in a neutral box', () => {
    const wrapper = mount(I9kPixelPanel, {
      slots: { bar: 'snippet.sh', action: '<button>Copy</button>', default: '<p>git status</p>' },
    });

    expect(wrapper.element.tagName).toBe('DIV');
    expect(wrapper.classes()).toEqual(['i9k-pixel-panel', 'i9k-pixel-panel--neutral']);
    expect(wrapper.get(part('bar')).text()).toBe('snippet.shCopy');
    expect(wrapper.get(`${part('bar')} ${part('action')} button`).text()).toBe('Copy');
    expect(wrapper.get(part('body')).text()).toBe('git status');
  });

  it('leaves out the parts it is not given', () => {
    const barOnly = mount(I9kPixelPanel, { slots: { bar: 'checklist.pdf' } });
    expect(barOnly.find(part('action')).exists()).toBe(false);
    expect(barOnly.find(part('body')).exists()).toBe(false);

    const bodyOnly = mount(I9kPixelPanel, { slots: { default: 'Body' } });
    expect(bodyOnly.find(part('bar')).exists()).toBe(false);
  });

  it('renders the chosen root and tone, and forwards attributes to the root', () => {
    const wrapper = mount(I9kPixelPanel, {
      props: { as: 'li', tone: 'primary' },
      attrs: { class: 'item', id: 'prompt' },
    });

    expect(wrapper.element.tagName).toBe('LI');
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining(['item', 'i9k-pixel-panel', 'i9k-pixel-panel--primary']),
    );
    expect(wrapper.attributes('id')).toBe('prompt');
  });

  it('server-renders without an inline style', async () => {
    const html = await renderToString(
      createSSRApp({
        components: { I9kPixelPanel },
        template:
          '<I9kPixelPanel tone="primary"><template #bar>prompt.md</template>Hi</I9kPixelPanel>',
      }),
    );

    expect(html).toContain('i9k-pixel-panel--primary');
    expect(html).not.toContain('style=');
  });
});
