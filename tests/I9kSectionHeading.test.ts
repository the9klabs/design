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

  it('sets a marked phrase of the title in the accent element', () => {
    const wrapper = mount(I9kSectionHeading, {
      props: { title: 'Not talk. *Numbers.* <b>x</b>' },
    });

    const title = wrapper.get('h2');
    expect(title.text()).toBe('Not talk. Numbers. <b>x</b>');
    // text() trims, so this one catches a space added at either end.
    expect(title.element.textContent).toBe('Not talk. Numbers. <b>x</b>');
    expect(title.findAll('em')).toHaveLength(1);
    expect(title.get('em.i9k-accent-text').text()).toBe('Numbers.');
    expect(title.find('b').exists()).toBe(false);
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

  it('marks a phrase in the title only, not in the eyebrow above it', () => {
    const wrapper = mount(I9kSectionHeading, {
      props: { title: 'Not talk. *Numbers.*', eyebrow: '*Proof*' },
    });

    expect(wrapper.get('.section-heading-eyebrow').text()).toBe('*Proof*');
    expect(wrapper.get('h2').text()).toBe('Not talk. Numbers.');
    expect(wrapper.findAll('em')).toHaveLength(1);
  });
});
