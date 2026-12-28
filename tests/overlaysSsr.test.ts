// @vitest-environment node
import { renderToString } from '@vue/server-renderer';
import { createSSRApp, h } from 'vue';
import { describe, expect, it } from 'vitest';

import { I9kModal, I9kNavMenu, I9kNavigation, I9kSidebarLayout } from '../src';

const links = [{ id: 'blog', label: 'Blog', href: '/blog' }];

describe('overlay SSR', () => {
  it('renders open modals, menus and drawers without a document to lock', async () => {
    expect(typeof document).toBe('undefined');

    const context: { teleports?: Record<string, string> } = {};
    const html = await renderToString(
      createSSRApp({
        render: () => [
          h(I9kNavigation, { links, phoneMenu: true }),
          h(I9kNavMenu, { links, open: true }),
          h(I9kSidebarLayout, { sidebarLabel: 'Lessons', drawerOpen: true }, () => 'Lesson'),
          h(I9kModal, { title: 'Edit', open: true }, () => 'Fields'),
        ],
      }),
      context,
    );

    expect(html).toContain('Lesson');
    expect(html).toContain('Fields');
    expect(context.teleports?.body).toContain('nav-menu__panel');
  });
});
