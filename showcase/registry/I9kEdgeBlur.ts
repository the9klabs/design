import type { ShowcaseEntry } from './types';

export const I9kEdgeBlurEntry: ShowcaseEntry = {
  name: 'I9kEdgeBlur',
  section: 'chrome',
  summary:
    'Decorative, non-interactive strip that dissolves the page into a blur toward the top or bottom edge, with no visible line where it starts. I9kNavigation draws its own.',
  agentPrompt: `Use I9kEdgeBlur from @9klabs/design to soften the edge of the screen, or of a scrolling box, that content scrolls past.

import { I9kEdgeBlur } from '@9klabs/design';

Props:
- edge?: 'top' | 'bottom' (default 'bottom') — the edge the blur grows toward.
Emits: none. Slots: none.

Behavior: it renders \`position: absolute\` along that edge of its nearest positioned ancestor, \`--i9k-edge-blur-height\` (8rem) tall, with \`aria-hidden="true"\` and \`pointer-events: none\`. To pin it to the screen, give it \`position: fixed\` from your own class. It has no \`z-index\`: it blurs what is painted before it.

IMPORTANT: never put \`opacity\` below 1, \`filter\` or \`mask\` on it or on an ancestor: the blur then has nothing behind it and disappears. Move it out of view with \`transform\` instead.

IMPORTANT: I9kNavigation draws its own with \`phone-menu\` and \`edge-blur\`; do not add a second one behind the bar. Do not lay it over text people read at length.

Usage:
<I9kEdgeBlur class="page-foot-blur" />
.page-foot-blur { position: fixed; }`,
  gotchas: [
    'An ancestor (or the component itself) with `opacity` below 1, `filter` or `mask` turns the blur off; hide it with `transform`.',
    'It is `position: absolute`, so its parent needs a `position`; add `position: fixed` in your own class to pin it to the screen.',
    'It blurs only what is painted before it: content with a higher `z-index` stays sharp above it.',
  ],
  demos: [
    {
      label: 'Bottom edge of a box',
      code: `<div style="position: relative; overflow: hidden; height: 14rem; padding: var(--spacing-8); border: 1px solid var(--border-color); border-radius: var(--radius-md);">
  <p v-for="line in 9" :key="line" style="margin: 0 0 var(--spacing-4);">The page dissolves toward this edge.</p>
  <I9kEdgeBlur />
</div>`,
    },
  ],
};
