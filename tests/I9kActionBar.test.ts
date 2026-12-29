import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import I9kActionBar from '../src/components/I9kActionBar.vue';

describe('I9kActionBar', () => {
  it('is a named group with its status before its actions', () => {
    const wrapper = mount(I9kActionBar, {
      props: { label: 'Lesson actions' },
      slots: { status: 'Unsaved changes', default: '<button type="button">Save</button>' },
    });

    expect(wrapper.attributes('role')).toBe('group');
    expect(wrapper.attributes('aria-label')).toBe('Lesson actions');
    expect(wrapper.element.children[0].textContent).toBe('Unsaved changes');
    expect(wrapper.element.children[1].textContent).toBe('Save');
  });

  it('renders no status box without a status', () => {
    const wrapper = mount(I9kActionBar, {
      props: { label: 'Actions' },
      slots: { default: 'Save' },
    });

    expect(wrapper.find('.i9k-action-bar__status').exists()).toBe(false);
  });
});
