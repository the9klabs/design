import { describe, expect, it } from 'vitest';

import { buttonRoot, linkAttrs, linkTag } from '../src/utils/links';

const RouterLink = { name: 'RouterLink' };

describe('linkTag and linkAttrs', () => {
  it.each(['/', '/blog', '/blog/a:b', '#pricing', '?page=2', 'about'])(
    'routes %s through the link component, with `to` alone',
    (href) => {
      expect(linkTag(RouterLink, href)).toBe(RouterLink);
      expect(linkAttrs(RouterLink, href)).toEqual({ to: href });
      expect(linkAttrs(RouterLink, href)).not.toHaveProperty('href');
    },
  );

  it.each([
    'https://9k.school',
    'HTTP://9k.school',
    '//cdn.9k.school/logo.svg',
    'mailto:hello@example.com',
    'tel:+201000000000',
  ])('keeps %s a plain anchor', (href) => {
    expect(linkTag(RouterLink, href)).toBe('a');
    expect(linkAttrs(RouterLink, href)).toEqual({ href });
  });

  it('renders anchors when there is no link component', () => {
    expect(linkTag(null, '/blog')).toBe('a');
    expect(linkAttrs(null, '/blog')).toEqual({ href: '/blog' });
  });
});

describe('buttonRoot', () => {
  const props = { to: null, href: null, type: 'submit', linkComponent: null } as const;

  it('is a native button with its type when there is nowhere to go', () => {
    expect(buttonRoot(props)).toEqual({ tag: 'button', attrs: { type: 'submit' } });
  });

  it('is an anchor for `to` or `href`, and `to` wins when both are set', () => {
    expect(buttonRoot({ ...props, to: '/a' })).toEqual({ tag: 'a', attrs: { href: '/a' } });
    expect(buttonRoot({ ...props, href: '/b' })).toEqual({ tag: 'a', attrs: { href: '/b' } });
    expect(buttonRoot({ ...props, to: '/a', href: '/b' }).attrs).toEqual({ href: '/a' });
  });

  it('gives `to` to the link component and keeps `href` an anchor', () => {
    const linkComponent = RouterLink;

    expect(buttonRoot({ ...props, to: '/a', linkComponent })).toEqual({
      tag: RouterLink,
      attrs: { to: '/a' },
    });
    expect(buttonRoot({ ...props, href: '/b', linkComponent }).tag).toBe('a');
  });
});
