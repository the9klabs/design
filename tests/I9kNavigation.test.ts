import { defineComponent, nextTick } from 'vue';
import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import I9kNavigation from '../src/components/I9kNavigation.vue';
import { pageScrolls } from './fixtures/pageScroll';

const links = [
  { id: 'blog', label: 'Blog', href: '/blog' },
  { id: 'talks', label: 'Talks', href: '/talks' },
];

const RouterLinkStub = defineComponent({
  props: { to: { type: [String, Object], required: true } },
  template: '<a data-router-link :href="to"><slot /></a>',
});

describe('I9kNavigation', () => {
  it('renders plain anchors for the brand and every link by default', () => {
    const wrapper = mount(I9kNavigation, { props: { links, brandHref: '/home' } });

    expect(wrapper.get('.navigation__brand').attributes('href')).toBe('/home');
    expect(wrapper.findAll('.navigation__link').map((link) => link.attributes('href'))).toEqual([
      '/blog',
      '/talks',
    ]);
  });

  it('hands every destination to a caller-supplied link component', () => {
    const wrapper = mount(I9kNavigation, {
      props: { links, brandHref: '/home', linkComponent: RouterLinkStub },
    });
    const rendered = wrapper.findAllComponents(RouterLinkStub);

    expect(rendered.map((link) => link.props('to'))).toEqual(['/home', '/blog', '/talks']);
    // The href is the link component's own: the bar must not pass one that replaces it.
    expect(wrapper.findAll('[data-router-link]').map((link) => link.attributes('href'))).toEqual([
      '/home',
      '/blog',
      '/talks',
    ]);
  });

  it('keeps an external link a plain anchor, because a router cannot resolve it', () => {
    const wrapper = mount(I9kNavigation, {
      props: {
        links: [...links, { id: 'school', label: 'School', href: 'https://9k.school' }],
        linkComponent: RouterLinkStub,
      },
    });
    const school = wrapper.findAll('.navigation__link')[2];

    expect(school.attributes('href')).toBe('https://9k.school');
    expect(school.attributes('data-router-link')).toBeUndefined();
  });

  it('still emits navigate when the menu renders a link component', async () => {
    const wrapper = mount(I9kNavigation, { props: { links, linkComponent: RouterLinkStub } });
    await wrapper.findAll('.navigation__link')[1].trigger('click');

    expect(wrapper.emitted('navigate')?.[0]?.[0]).toEqual(links[1]);
  });

  it('keeps the accessible brand name on a link component', () => {
    const wrapper = mount(I9kNavigation, {
      props: { links, brandLabel: 'Ismail9k home', linkComponent: RouterLinkStub },
    });

    expect(wrapper.get('.navigation__brand').attributes('aria-label')).toBe('Ismail9k home');
  });

  it('names the navigation landmark apart from the brand link', () => {
    const wrapper = mount(I9kNavigation, { props: { links, brandLabel: 'Ismail9k home' } });

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Main');
    expect(wrapper.get('.navigation__brand').attributes('aria-label')).toBe('Ismail9k home');
  });

  it('takes a translated name for the landmark', () => {
    const wrapper = mount(I9kNavigation, { props: { links, navLabel: 'الرئيسي' } });

    expect(wrapper.get('nav').attributes('aria-label')).toBe('الرئيسي');
  });

  it('lays the bar out in the shared page column', () => {
    const wrapper = mount(I9kNavigation, { props: { links } });

    expect(wrapper.get('nav').classes()).toContain('i9k-container');
  });

  it('exposes the compact state to the actions slot as well as the brand', () => {
    const wrapper = mount(I9kNavigation, {
      props: { links },
      slots: {
        brand: '<template #default="{ compact }"><b>{{ String(compact) }}</b></template>',
        actions: '<template #default="{ compact }"><i>{{ String(compact) }}</i></template>',
      },
    });

    expect(wrapper.get('b').text()).toBe('false');
    expect(wrapper.get('i').text()).toBe('false');
  });
});

describe('I9kNavigation phone menu', () => {
  let growPastPhone: () => void = () => {};
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_: string, listener: () => void) => {
        growPastPhone = listener;
      },
      removeEventListener: () => {},
    }));
  });

  const mounted: { unmount: () => void }[] = [];
  const mountOpen = async () => {
    const wrapper = mount(I9kNavigation, {
      props: { links, phoneMenu: true, openLabel: 'Open', closeLabel: 'Close' },
      slots: { actions: '<button class="theme">Theme</button><a class="login" href="#in">In</a>' },
      attachTo: document.body,
    });
    mounted.push(wrapper);
    await wrapper.get('.navigation__toggle').trigger('click');
    return wrapper;
  };
  const expanded = (wrapper: ReturnType<typeof mount>) =>
    wrapper.get('.navigation__toggle').attributes('aria-expanded');

  afterEach(() => {
    while (mounted.length) mounted.pop()?.unmount();
    vi.unstubAllGlobals();
  });

  it('has no menu button unless asked for', () => {
    expect(mount(I9kNavigation, { props: { links } }).find('.navigation__toggle').exists()).toBe(
      false,
    );
  });

  it('opens the links and actions it already holds, naming the button for what it will do', async () => {
    const wrapper = await mountOpen();
    const toggle = wrapper.get('.navigation__toggle');

    expect(expanded(wrapper)).toBe('true');
    expect(toggle.attributes('aria-label')).toBe('Close');
    const menu = wrapper.get(`[id="${toggle.attributes('aria-controls')}"]`);
    expect(menu.findAll('.navigation__link')).toHaveLength(2);
    expect(menu.find('.theme').exists()).toBe(true);

    await toggle.trigger('click');
    expect(expanded(wrapper)).toBe('false');
    expect(toggle.attributes('aria-label')).toBe('Open');
  });

  it('keeps the pinned action out of the menu, and its link closes the menu', async () => {
    expect(mount(I9kNavigation, { props: { links } }).find('.navigation__pinned').exists()).toBe(
      false,
    );
    const wrapper = mount(I9kNavigation, {
      props: { links, phoneMenu: true },
      slots: { pinned: '<a class="signup" href="#up">Sign up</a>' },
      attachTo: document.body,
    });
    mounted.push(wrapper);
    const toggle = wrapper.get('.navigation__toggle');
    await toggle.trigger('click');

    const menu = wrapper.get(`[id="${toggle.attributes('aria-controls')}"]`);
    expect(menu.find('.signup').exists()).toBe(false);

    await wrapper.get('.signup').trigger('click');
    expect(expanded(wrapper)).toBe('false');
  });

  it('locks page scrolling only while open, and releases it when unmounted open', async () => {
    const wrapper = await mountOpen();
    expect(pageScrolls()).toBe(false);

    await wrapper.get('.navigation__toggle').trigger('click');
    expect(pageScrolls()).toBe(true);

    await wrapper.get('.navigation__toggle').trigger('click');
    wrapper.unmount();
    expect(pageScrolls()).toBe(true);
  });

  it('closes on Escape and gives focus back to the button', async () => {
    const wrapper = await mountOpen();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();

    expect(expanded(wrapper)).toBe('false');
    expect(document.activeElement).toBe(wrapper.get('.navigation__toggle').element);
  });

  it('closes on a link of its own or of the actions, but not on another control', async () => {
    const wrapper = await mountOpen();
    await wrapper.get('.theme').trigger('click');
    expect(expanded(wrapper)).toBe('true');

    await wrapper.get('.login').trigger('click');
    expect(expanded(wrapper)).toBe('false');

    await wrapper.get('.navigation__toggle').trigger('click');
    await wrapper.get('.navigation__link').trigger('click');
    expect(expanded(wrapper)).toBe('false');
  });

  it.each([
    [
      'a press outside',
      () => document.body.dispatchEvent(new Event('pointerdown', { bubbles: true })),
    ],
    ['the back button', () => window.dispatchEvent(new PopStateEvent('popstate'))],
    ['growing past a phone', () => growPastPhone()],
  ])('closes on %s', async (_, leave) => {
    const wrapper = await mountOpen();
    leave();
    await nextTick();

    expect(expanded(wrapper)).toBe('false');
  });

  it('closes when focus moves on to the page', async () => {
    const wrapper = await mountOpen();
    await wrapper
      .get('.login')
      .trigger('focusout', { relatedTarget: wrapper.get('.theme').element });
    expect(expanded(wrapper)).toBe('true');

    await wrapper.get('.login').trigger('focusout', { relatedTarget: document.body });
    expect(expanded(wrapper)).toBe('false');
  });
});
