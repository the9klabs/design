import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import I9kPageHeader from '../src/components/I9kPageHeader.vue';

describe('I9kPageHeader', () => {
  it('renders component-owned title typography without consumer classes', () => {
    const wrapper = mount(I9kPageHeader, {
      props: {
        title: 'Shared page heading',
        description: 'Shared supporting copy',
        level: 2,
      },
    });

    const title = wrapper.get('h2');
    expect(title.text()).toBe('Shared page heading');
    expect(title.classes()).toContain('page-header-title');
    expect(title.classes()).not.toContain('main-title');
    expect(wrapper.get('.lede').text()).toBe('Shared supporting copy');
  });

  it('sets a marked phrase of the title in the accent element', () => {
    const wrapper = mount(I9kPageHeader, {
      props: { title: 'Not talk. *Numbers.* <b>x</b>' },
    });

    const title = wrapper.get('h1');
    expect(title.text()).toBe('Not talk. Numbers. <b>x</b>');
    // text() trims, so this one catches a space added at either end.
    expect(title.element.textContent).toBe('Not talk. Numbers. <b>x</b>');
    expect(title.findAll('em')).toHaveLength(1);
    expect(title.get('em.i9k-accent-text').text()).toBe('Numbers.');
    expect(title.find('b').exists()).toBe(false);
  });

  it('sets a marked Arabic phrase in the accent element', () => {
    const wrapper = mount(I9kPageHeader, { props: { title: 'عملي، *مش كلام*' } });

    expect(wrapper.get('h1').text()).toBe('عملي، مش كلام');
    expect(wrapper.get('h1 em.i9k-accent-text').text()).toBe('مش كلام');
  });

  it('renders a missing title blank and a numeric one as its digits', () => {
    const titleText = (title: unknown) =>
      mount(I9kPageHeader, {
        props: { title: title as string },
        // Vue warns about the prop's type, which is the point here.
        global: { config: { warnHandler: () => {} } },
      }).get('h1').element.textContent;

    expect(titleText(undefined)).toBe('');
    expect(titleText(null)).toBe('');
    expect(titleText(404)).toBe('404');
  });
});
