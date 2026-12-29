import { createSSRApp, defineComponent } from 'vue';
import { renderToString } from '@vue/server-renderer';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import I9kSideNav from '../src/components/I9kSideNav.vue';

const links = [
  { id: 'dashboard', label: 'Dashboard', href: '/admin' },
  { id: 'courses', label: 'Courses', href: '/admin/courses', current: true },
  { id: 'orders', label: 'Orders', href: '/admin/orders' },
];

const RouterLinkStub = defineComponent({
  props: { to: { type: [String, Object], required: true } },
  template: '<a data-router-link :href="to"><slot /></a>',
});

describe('I9kSideNav', () => {
  it('is a navigation landmark named by its label', () => {
    const wrapper = mount(I9kSideNav, { props: { label: 'Admin sections', links } });

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Admin sections');
  });

  it('lists every link in order, with its label and destination', () => {
    const wrapper = mount(I9kSideNav, { props: { label: 'Admin sections', links } });

    expect(
      wrapper.findAll('nav li a').map((link) => [link.text(), link.attributes('href')]),
    ).toEqual([
      ['Dashboard', '/admin'],
      ['Courses', '/admin/courses'],
      ['Orders', '/admin/orders'],
    ]);
  });

  it('marks the current link, and only it, as the current page', () => {
    const wrapper = mount(I9kSideNav, { props: { label: 'Admin sections', links } });

    expect(wrapper.findAll('a').map((link) => link.attributes('aria-current'))).toEqual([
      undefined,
      'page',
      undefined,
    ]);
  });

  it('marks nothing current when no link is', () => {
    const wrapper = mount(I9kSideNav, {
      props: {
        label: 'Admin sections',
        links: links.map((link) => ({ ...link, current: undefined })),
      },
    });

    expect(wrapper.find('[aria-current]').exists()).toBe(false);
  });

  it('renders links through the given link component, passing the destination as `to`', () => {
    const wrapper = mount(I9kSideNav, {
      props: { label: 'Admin sections', links, linkComponent: RouterLinkStub },
    });

    const rendered = wrapper.findAll('[data-router-link]');
    expect(rendered).toHaveLength(3);
    expect(rendered[1]!.attributes('href')).toBe('/admin/courses');
    expect(rendered[1]!.attributes('aria-current')).toBe('page');
  });

  it('renders the footer slot inside the navigation, after the list', () => {
    const wrapper = mount(I9kSideNav, {
      props: { label: 'Account sections', links },
      slots: { footer: '<a href="/courses" data-footer-link>Browse the courses</a>' },
    });

    const footer = wrapper.get('[data-footer-link]');
    expect(wrapper.get('nav').element.contains(footer.element)).toBe(true);
    expect(wrapper.get('ul').element.contains(footer.element)).toBe(false);
  });

  it('draws a decorative icon on the rows that name one', () => {
    const wrapper = mount(I9kSideNav, {
      props: { label: 'Admin sections', links: [{ ...links[0]!, icon: 'dashboard' }, links[1]!] },
    });

    const rows = wrapper.findAll('a');
    expect(rows[0]!.get('svg').attributes('aria-hidden')).toBe('true');
    expect(rows[1]!.find('svg').exists()).toBe(false);
  });

  describe('a group', () => {
    const grouped = (current?: string) => [
      { id: 'dashboard', label: 'Dashboard', href: '/admin', current: current === 'dashboard' },
      {
        id: 'sales',
        label: 'Sales',
        children: [
          { id: 'orders', label: 'Orders', href: '/admin/orders', current: current === 'orders' },
          { id: 'report', label: 'Sales report', href: '/admin/sales' },
        ],
      },
      {
        id: 'tools',
        label: 'Tools',
        children: [
          { id: 'quiz', label: 'Quizzes', href: '/admin/quizzes', current: current === 'quiz' },
        ],
      },
    ];
    const mountOn = (current?: string) =>
      mount(I9kSideNav, { props: { label: 'Admin sections', links: grouped(current) } });
    type Wrapper = ReturnType<typeof mountOn>;
    const openStates = (wrapper: Wrapper) =>
      wrapper.findAll('details').map((group) => (group.element as HTMLDetailsElement).open);
    // jsdom does not toggle a <details> when its summary is pressed.
    const press = async (wrapper: Wrapper, index: number) => {
      const group = wrapper.findAll('details')[index]!;
      const element = group.element as HTMLDetailsElement;
      element.open = !element.open;
      await group.trigger('toggle');
    };

    it('names a disclosure, not a link, and lists its pages as links', () => {
      const wrapper = mountOn();

      expect(wrapper.findAll('summary').map((row) => row.text())).toEqual(['Sales', 'Tools']);
      expect(wrapper.find('summary a').exists()).toBe(false);
      expect(wrapper.findAll('li li a').map((link) => link.attributes('href'))).toEqual([
        '/admin/orders',
        '/admin/sales',
        '/admin/quizzes',
      ]);
    });

    it('starts open only when it holds the current page', () => {
      expect(openStates(mountOn('orders'))).toEqual([true, false]);
      expect(openStates(mountOn('dashboard'))).toEqual([false, false]);
    });

    it('is open in the server render when it holds the current page', async () => {
      const html = await renderToString(
        createSSRApp(I9kSideNav, { label: 'Admin sections', links: grouped('orders') }),
      );

      expect(html.match(/<details[^>]* open/g)).toHaveLength(1);
    });

    it('keeps what the reader opened or closed before the script started', async () => {
      const app = () => createSSRApp(I9kSideNav, { label: 'Sections', links: grouped('orders') });
      const container = document.createElement('div');
      document.body.append(container);
      container.innerHTML = await renderToString(app());
      const groups = [...container.querySelectorAll('details')];
      groups[0]!.open = false;
      groups[1]!.open = true;

      const hydrated = app();
      hydrated.mount(container);

      expect([...container.querySelectorAll('details')]).toEqual(groups);
      expect(groups.map((group) => group.open)).toEqual([false, true]);
      hydrated.unmount();
      container.remove();
    });

    it('opens when the reader arrives on one of its pages, leaving the others as they were', async () => {
      const wrapper = mountOn('orders');

      await wrapper.setProps({ links: grouped('quiz') });

      expect(openStates(wrapper)).toEqual([true, true]);
    });

    it('stays as the reader left it across a navigation', async () => {
      const wrapper = mountOn('orders');
      await press(wrapper, 0);
      await press(wrapper, 1);

      await wrapper.setProps({ links: grouped('dashboard') });

      expect(openStates(wrapper)).toEqual([false, true]);
    });

    it('marks only the current page', () => {
      const wrapper = mountOn('orders');

      expect(wrapper.findAll('[aria-current="page"]').map((link) => link.text())).toEqual([
        'Orders',
      ]);
    });

    it('renders its pages through the link component too', () => {
      const wrapper = mount(I9kSideNav, {
        props: { label: 'Admin sections', links: grouped(), linkComponent: RouterLinkStub },
      });

      expect(wrapper.findAll('li li [data-router-link]')).toHaveLength(3);
    });
  });
});
