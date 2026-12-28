import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import I9kIcon from '../src/components/I9kIcon.vue';
import { I9K_ICON_NAMES } from '../src/types/icons';

const editorIcons = [
  'add',
  'edit',
  'delete',
  'close',
  'arrowUp',
  'arrowDown',
  'archive',
  'unarchive',
  'eye',
  'eyeOff',
  'warning',
] as const;

// Material's "menu": three horizontal bars, the sidebar and menu toggle glyph.
// The set's older `menu` key is Material's vertical kebab ("more options").
const BARS_PATH = 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z';

describe('I9kIcon bars icon', () => {
  it('ships three horizontal bars under the name bars', () => {
    expect(I9K_ICON_NAMES).toContain('bars');
    const wrapper = mount(I9kIcon, { props: { name: 'bars' } });
    expect(wrapper.get('svg').attributes('viewBox')).toBe('0 0 24 24');
    expect(wrapper.get('path').attributes('d')).toBe(BARS_PATH);
  });
});

describe('I9kIcon editor icons', () => {
  it.each(editorIcons)('ships the %s icon', (name) => {
    expect(I9K_ICON_NAMES).toContain(name);
    const wrapper = mount(I9kIcon, { props: { name } });
    expect(wrapper.get('svg').attributes('viewBox')).toBe('0 0 24 24');
    expect(wrapper.get('path').attributes('d')).toMatch(/^M/);
  });
});

describe('I9kIcon share icons', () => {
  it.each(['link', 'markdown', 'check'] as const)('ships the %s icon', (name) => {
    expect(I9K_ICON_NAMES).toContain(name);
    const wrapper = mount(I9kIcon, { props: { name } });
    expect(wrapper.get('svg').attributes('viewBox')).toBe('0 0 24 24');
    expect(wrapper.get('path').attributes('d')).toMatch(/^M/);
  });
});

describe('I9kIcon account icon', () => {
  it('ships the user icon', () => {
    expect(I9K_ICON_NAMES).toContain('user');
    const wrapper = mount(I9kIcon, { props: { name: 'user' } });
    expect(wrapper.get('svg').attributes('viewBox')).toBe('0 0 24 24');
    expect(wrapper.get('path').attributes('d')).toMatch(/^M/);
  });
});

describe('I9kIcon prop updates', () => {
  it('redraws in place when name changes', async () => {
    const wrapper = mount(I9kIcon, { props: { name: 'link' } });
    const svg = wrapper.get('svg').element;
    const linkPath = wrapper.get('path').attributes('d');

    await wrapper.setProps({ name: 'check' });

    expect(wrapper.get('path').attributes('d')).not.toBe(linkPath);
    expect(wrapper.get('path').attributes('d')).toBe(
      'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    );
    expect(wrapper.get('svg').element).toBe(svg);
  });

  it('takes the viewBox of an icon that declares its own', async () => {
    const wrapper = mount(I9kIcon, { props: { name: 'mail' } });

    await wrapper.setProps({ name: '9klabs' });
    expect(wrapper.get('svg').attributes('viewBox')).toBe('0 0 1024 1024');

    await wrapper.setProps({ name: 'mail' });
    expect(wrapper.get('svg').attributes('viewBox')).toBe('0 0 24 24');
  });

  it('becomes an image when a title is given later', async () => {
    const wrapper = mount(I9kIcon, { props: { name: 'mail' } });
    expect(wrapper.get('svg').attributes('aria-hidden')).toBe('true');

    await wrapper.setProps({ title: 'Email' });

    expect(wrapper.get('svg').attributes('aria-hidden')).toBeUndefined();
    expect(wrapper.get('svg').attributes('role')).toBe('img');
  });
});
