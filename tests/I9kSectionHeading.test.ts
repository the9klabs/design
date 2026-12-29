import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import I9kSectionHeading from '../src/components/I9kSectionHeading.vue';

describe('I9kSectionHeading', () => {
  it('renders component-owned title typography without consumer classes', () => {
    const wrapper = mount(I9kSectionHeading, {
      props: {
        title: 'Shared section heading',
        description: 'Section supporting copy',
        level: 3,
      },
    });

    const title = wrapper.get('h3');
    expect(title.text()).toBe('Shared section heading');
    expect(title.classes()).toContain('section-heading-title');
    expect(title.classes()).not.toContain('title');
    expect(wrapper.get('.section-heading-description').text()).toBe('Section supporting copy');
  });

  it('renders the eyebrow above the heading, outside it', () => {
    const wrapper = mount(I9kSectionHeading, {
      props: { title: 'Books', eyebrow: 'Reading', id: 'books' },
    });

    const eyebrow = wrapper.get('p.section-heading-eyebrow');
    expect(eyebrow.text()).toBe('Reading');
    expect(wrapper.element.firstElementChild).toBe(eyebrow.element);

    const title = wrapper.get('h2');
    expect(title.text()).toBe('Books');
    expect(title.attributes('id')).toBe('books');
  });

  it.each([undefined, null, ''])('renders no eyebrow for %s', (eyebrow) => {
    const wrapper = mount(I9kSectionHeading, { props: { title: 'Books', eyebrow } });

    expect(wrapper.find('.section-heading-eyebrow').exists()).toBe(false);
    expect(wrapper.element.firstElementChild?.tagName).toBe('H2');
  });
});
