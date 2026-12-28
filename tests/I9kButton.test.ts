import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import I9kButton from '../src/components/I9kButton.vue';

describe('I9kButton', () => {
  it('renders a typed button with the default variant', () => {
    const wrapper = mount(I9kButton, {
      slots: { default: 'Save changes' },
    });

    const button = wrapper.get('button');
    expect(button.text()).toBe('Save changes');
    expect(button.attributes('type')).toBe('button');
    expect(button.classes()).toContain('btn--default');
  });

  it('renders an anchor when an href is provided', () => {
    const wrapper = mount(I9kButton, {
      props: { href: '/projects', variant: 'primary' },
      slots: { default: 'View projects' },
    });

    const link = wrapper.get('a');
    expect(link.attributes('href')).toBe('/projects');
    expect(link.attributes('type')).toBeUndefined();
    expect(link.classes()).toContain('btn--primary');
  });

  describe('with a link component', () => {
    const RouterLinkStub = {
      props: ['to'],
      template: '<a data-router-link :href="to"><slot /></a>',
    };

    it('leaves the href to the link component, so the link can be reached with Tab', () => {
      const wrapper = mount(I9kButton, {
        props: { to: '/pricing', linkComponent: RouterLinkStub },
        slots: { default: 'See pricing' },
      });
      const link = wrapper.get('[data-router-link]');

      expect(link.attributes('href')).toBe('/pricing');
      expect(link.attributes('type')).toBeUndefined();
      expect(link.text()).toBe('See pricing');
    });

    it('hands over a route object as it is', () => {
      const to = { name: 'pricing' };
      const wrapper = mount(I9kButton, { props: { to, linkComponent: RouterLinkStub } });

      expect(wrapper.getComponent(RouterLinkStub).props('to')).toEqual(to);
    });

    it('renders a plain anchor for an href', () => {
      const wrapper = mount(I9kButton, {
        props: { href: 'https://9k.school', linkComponent: RouterLinkStub },
      });

      expect(wrapper.get('a').attributes('href')).toBe('https://9k.school');
      expect(wrapper.find('[data-router-link]').exists()).toBe(false);
    });
  });

  it('uses the medium size by default', () => {
    const wrapper = mount(I9kButton, { slots: { default: 'Save' } });

    expect(wrapper.get('button').classes()).toEqual(
      expect.arrayContaining([
        'btn',
        'btn--default',
        'i9k-button',
        'i9k-button--default',
        'i9k-button--md',
      ]),
    );
  });

  it.each(['sm', 'md', 'lg'] as const)('renders the %s size', (size) => {
    const wrapper = mount(I9kButton, {
      props: { size },
      slots: { default: size },
    });

    expect(wrapper.get('button').classes()).toContain(`i9k-button--${size}`);
  });

  it('keeps the active compatibility class', () => {
    const wrapper = mount(I9kButton, {
      props: { variant: 'filter', active: true },
      slots: { default: 'Selected' },
    });

    expect(wrapper.get('button').classes()).toEqual(
      expect.arrayContaining(['btn--filter', 'i9k-button--filter', 'is-active']),
    );
  });
});
