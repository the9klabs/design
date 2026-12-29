import type { ShowcaseEntry } from './types';

export const I9kSideNavEntry: ShowcaseEntry = {
  name: 'I9kSideNav',
  section: 'chrome',
  summary:
    "An app sidebar's section links: a labelled navigation landmark holding a vertical list of links and groups that open in place, with an icon per row, the current section marked, and a footer slot below the list.",
  agentPrompt: `Use I9kSideNav from @9klabs/design for the section links in an app's sidebar, inside I9kSidebarLayout's \`sidebar\` slot.

import { I9kSideNav, type I9kSideNavLink } from '@9klabs/design';

Props:
- label: string (required) — the navigation landmark's accessible name, such as "Admin sections".
- links: (I9kSideNavLink | I9kSideNavGroup)[] (required). A link is { id: string; label: string; href: string; icon?: I9kPixelIconName; current?: boolean }. Set current on the section the reader is in; that link renders aria-current="page". A group is { id: string; label: string; icon?: I9kPixelIconName; children: I9kSideNavLink[] }: always pass all its children, and set current on the child.
- linkComponent?: string | object | null (default null) — render the links with this component instead of a plain <a>, receiving the destination as \`to\`. Pass an imported component (RouterLink from 'vue-router', or NuxtLink from '#components' in Nuxt), not its name as a string. Links to other sites (\`https:\`, \`mailto:\`, \`tel:\`, \`//host\`) stay a plain <a>.

Slots:
- footer — below the list, inside the landmark: a secondary link such as "Browse the courses".

The component does not read the router. Decide \`current\` from the route in the caller, so a nested page (a course's editor under Courses) can mark its section.

Usage:
<I9kSidebarLayout sidebar-label="Admin sections">
  <template #sidebar>
    <I9kSideNav label="Admin sections" :links="links" :link-component="NuxtLink" />
  </template>
  ...
</I9kSidebarLayout>`,
  gotchas: [
    'Nothing is current unless a link says so: the component never compares hrefs with the location.',
    'The caller sets `current`, so mark the section, not only the exact page. A router link component may additionally set aria-current on its own exact match.',
    'A group is not a link: pressing it only opens or closes it. Give its landing page a child link.',
    'The group holding the current page starts open and opens when a navigation enters it. The component never closes one.',
    'Give every row in a list an icon, or none: a row without one starts further out than its neighbours.',
  ],
  demos: [
    {
      label: 'Admin sections',
      code: `<I9kSideNav
  label="Admin sections"
  :links="[
    { id: 'dashboard', label: 'Dashboard', href: '#dashboard' },
    { id: 'courses', label: 'Courses', href: '#courses', current: true },
    { id: 'orders', label: 'Orders', href: '#orders' },
  ]"
/>`,
    },
    {
      label: 'With icons and groups',
      code: `<I9kSideNav
  label="Admin sections"
  :links="[
    { id: 'dashboard', label: 'Dashboard', href: '#dashboard', icon: 'dashboard' },
    {
      id: 'sales',
      label: 'Sales',
      icon: 'cash',
      children: [
        { id: 'orders', label: 'Orders', href: '#orders', icon: 'receipt', current: true },
        { id: 'report', label: 'Sales report', href: '#report', icon: 'chart' },
      ],
    },
    {
      id: 'tools',
      label: 'Tools',
      icon: 'toolbox',
      children: [{ id: 'quizzes', label: 'Quizzes', href: '#quizzes', icon: 'quiz' }],
    },
  ]"
/>`,
    },
    {
      label: 'With a footer link',
      code: `<I9kSideNav
  label="Account sections"
  :links="[
    { id: 'profile', label: 'My account', href: '#profile', current: true },
    { id: 'orders', label: 'My orders', href: '#orders' },
  ]"
>
  <template #footer><a href="#courses">Browse the courses</a></template>
</I9kSideNav>`,
    },
  ],
};
