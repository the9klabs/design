import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import I9kEdgeBlur from '../src/components/I9kEdgeBlur.vue';

describe('I9kEdgeBlur', () => {
  it('is decoration along the bottom edge unless told otherwise', () => {
    const wrapper = mount(I9kEdgeBlur);

    expect(wrapper.attributes('aria-hidden')).toBe('true');
    expect(wrapper.classes()).toContain('i9k-edge-blur--bottom');
    expect(mount(I9kEdgeBlur, { props: { edge: 'top' } }).classes()).toContain(
      'i9k-edge-blur--top',
    );
  });
});
