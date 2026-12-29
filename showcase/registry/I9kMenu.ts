import type { ShowcaseEntry } from './types';

const groups = [
  [
    { id: 'grant', label: 'Grant access' },
    { id: 'payment', label: 'Record a payment' },
  ],
  [{ id: 'admin', label: 'Make admin' }],
];

export const I9kMenuEntry: ShowcaseEntry = {
  name: 'I9kMenu',
  section: 'actions',
  summary:
    'A text button that opens a small panel of grouped actions, for actions used too rarely to stay in the open.',
  agentPrompt: `Use I9kMenu from @9klabs/design to put rarely used actions behind one button, such as a page header's "Actions".

import { I9kMenu, type I9kMenuItem } from '@9klabs/design';

Props:
- label: string (required) — the button's visible text and accessible name.
- groups: I9kMenuItem[][] (required) — { id: string; label: string } items, in groups separated by a line. Empty groups are skipped.
- placement?: 'bottom' | 'top' (default 'bottom') — the side the panel opens on; use 'top' for a button at the bottom of the screen, as in I9kActionBar.

Emits:
- select — [id: string], fired after the panel has closed and focus is back on the button.

Behavior: a disclosure of ordinary buttons, not an ARIA menu (no role="menu" and no arrow keys): Tab walks from the button into the items. Escape, a press or keyboard focus outside, focus moving into an iframe, and choosing an item close the panel. Because focus is on the button when select fires, an I9kModal opened by the handler returns focus to the button when it closes. The closed panel uses the \`hidden\` attribute, never an inline style.

Usage:
<I9kMenu label="Actions" :groups="groups" @select="(id) => (dialog = id)" />`,
  gotchas: [
    'With no items the button still renders and opens an empty panel; leave the menu out when there is nothing to offer.',
    'Items are actions, not links; use `I9kProfileMenu` for an account menu with links.',
    'The panel aligns to the inline end of the button and is not teleported, so place it at the end of a header, outside anything with `overflow: hidden`.',
  ],
  demos: [
    {
      label: 'Grouped actions',
      code: `<div style="display: flex; justify-content: flex-end; min-height: 14rem">
  <I9kMenu label="Actions" :groups="groups" />
</div>`,
      state: { groups },
    },
  ],
};
