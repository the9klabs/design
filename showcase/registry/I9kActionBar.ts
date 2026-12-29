import type { ShowcaseEntry } from './types';

export const I9kActionBarEntry: ShowcaseEntry = {
  name: 'I9kActionBar',
  section: 'actions',
  summary:
    'A bar that stays at the bottom of the screen while a long page scrolls, with a status on one side and the page’s main actions on the other.',
  agentPrompt: `Use I9kActionBar from @9klabs/design to keep a long editor page's main actions, such as Save and Publish, in reach.

import { I9kActionBar } from '@9klabs/design';

Props:
- label: string (required): the group's accessible name; translate it.

Slots:
- default: the actions, at the inline end. Put the primary one last.
- status: what the page's state is, such as a badge and "Unsaved changes", at the inline start.

Behavior: position: sticky at the bottom of its parent, so it holds to the bottom of the screen while the parent is on screen and rests after the content at the end. Its items wrap on a narrow screen.

IMPORTANT: make it the last child of the element whose content it acts on. An ancestor with overflow: hidden or auto stops it from sticking to the screen.

IMPORTANT: give an I9kMenu inside it placement="top", or its panel opens below the screen.

Usage:
<I9kActionBar label="Lesson actions">
  <template #status>Unsaved changes</template>
  <I9kMenu label="More" placement="top" :groups="groups" @select="onSelect" />
  <I9kButton type="submit" form="lesson-form" variant="primary">Save</I9kButton>
</I9kActionBar>`,
  gotchas: [
    'Make it the last child of the content it acts on; an ancestor with `overflow: hidden` or `auto` stops it from sticking to the screen.',
    'Give an `I9kMenu` inside it `placement="top"`.',
    'A Save button outside its form needs the native `form` attribute.',
    'Set `scroll-padding-block-end` on the page so a field focused by keyboard is not left under the bar.',
  ],
  demos: [
    {
      label: 'Status, menu and save',
      code: `<div style="padding-block-start: 10rem">
  <I9kActionBar label="Lesson actions">
    <template #status><I9kBadge size="sm">Draft</I9kBadge> Unsaved changes</template>
    <I9kMenu label="More" placement="top" :groups="groups" />
    <I9kButton variant="primary">Save</I9kButton>
  </I9kActionBar>
</div>`,
      state: { groups: [[{ id: 'archive', label: 'Archive' }]] },
    },
  ],
};
