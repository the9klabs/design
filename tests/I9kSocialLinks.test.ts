import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';

import I9kSocialLinks from '../src/components/I9kSocialLinks.vue';

const items = [
  { name: 'GitHub', url: 'https://github.com/ismail9k', icon: 'github' as const },
  { name: 'YouTube', url: 'https://youtube.com/@9k', label: '9k School' },
  { name: 'LinkedIn', url: 'https://linkedin.com', label: 'linkedin' },
];
const namesOf = (props: InstanceType<typeof I9kSocialLinks>['$props']) =>
  mount(I9kSocialLinks, { props })
    .findAll('a')
    .map((link) => link.attributes('aria-label'));

describe('I9kSocialLinks', () => {
  it('names icon-only links after their platform', () => {
    expect(namesOf({ items })).toEqual([
      'Follow on GitHub',
      'Follow on YouTube',
      'Follow on LinkedIn',
    ]);
  });

  it('keeps the text a link shows in its name, so voice control can match it', () => {
    expect(namesOf({ items, labels: true })).toEqual([
      'Follow on GitHub',
      '9k School, Follow on YouTube',
      'Follow on LinkedIn',
    ]);
  });

  it('uses a translated name', () => {
    const followLabel = (platform: string) => `تابع على ${platform}`;

    expect(namesOf({ items, labels: true, followLabel })[1]).toBe('9k School, تابع على YouTube');
  });

  it('shows the label, or the name without one', () => {
    const wrapper = mount(I9kSocialLinks, { props: { items, labels: true } });

    expect(wrapper.findAll('.social-link-label').map((label) => label.text())).toEqual([
      'GitHub',
      '9k School',
      'linkedin',
    ]);
  });
});
