import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';

import I9kMenu from '../src/components/I9kMenu.vue';

const groups = [
  [
    { id: 'a', label: 'Grant access' },
    { id: 'b', label: 'Record a payment' },
  ],
  [],
  [{ id: 'c', label: 'Make admin' }],
];

const mounted: { unmount: () => void }[] = [];
const mountMenu = () => {
  const wrapper = mount(I9kMenu, {
    props: { label: 'Actions', groups },
    attachTo: document.body,
  });
  mounted.push(wrapper);
  return wrapper;
};
afterEach(() => {
  while (mounted.length) mounted.pop()!.unmount();
});

const trigger = (wrapper: ReturnType<typeof mountMenu>) => wrapper.get('.i9k-menu__trigger');
const panel = (wrapper: ReturnType<typeof mountMenu>) => wrapper.get('.i9k-menu__panel');

describe('I9kMenu', () => {
  it('is a labelled button that controls a closed panel', () => {
    const wrapper = mountMenu();

    expect(trigger(wrapper).element.tagName).toBe('BUTTON');
    expect(trigger(wrapper).text()).toBe('Actions');
    expect(trigger(wrapper).attributes('aria-expanded')).toBe('false');
    expect(trigger(wrapper).attributes('aria-controls')).toBe(panel(wrapper).attributes('id'));
    expect(panel(wrapper).attributes('hidden')).toBeDefined();
    expect(wrapper.find('[role="menu"]').exists()).toBe(false);
  });

  it('lists each non-empty group', async () => {
    const wrapper = mountMenu();
    await trigger(wrapper).trigger('click');

    expect(panel(wrapper).attributes('hidden')).toBeUndefined();
    expect(wrapper.findAll('ul').map((list) => list.findAll('button').length)).toEqual([2, 1]);
  });

  it('closes and refocuses the button before it reports the chosen item', async () => {
    const wrapper = mountMenu();
    await trigger(wrapper).trigger('click');
    let focused: Element | null = null;
    await wrapper.setProps({ onSelect: () => (focused = document.activeElement) } as object);

    await wrapper.get('[data-menu-item="b"]').trigger('click');

    expect(wrapper.emitted('select')).toEqual([['b']]);
    expect(focused).toBe(trigger(wrapper).element);
    expect(panel(wrapper).attributes('hidden')).toBeDefined();
  });

  it('closes on Escape and returns focus to the button', async () => {
    const wrapper = mountMenu();
    await trigger(wrapper).trigger('click');
    await wrapper.get('[data-menu-item="a"]').trigger('keydown', { key: 'Escape' });

    expect(trigger(wrapper).attributes('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger(wrapper).element);
  });

  it('opens below its button unless placed on top', async () => {
    const wrapper = mountMenu();
    expect(wrapper.classes()).toContain('i9k-menu--bottom');

    await wrapper.setProps({ placement: 'top' });
    expect(wrapper.classes()).toContain('i9k-menu--top');
  });

  it('closes on a press outside it', async () => {
    const wrapper = mountMenu();
    await trigger(wrapper).trigger('click');
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await nextTick();

    expect(trigger(wrapper).attributes('aria-expanded')).toBe('false');
  });
});
