import type { ShowcaseEntry } from './types';

export const I9kPixelPanelEntry: ShowcaseEntry = {
  name: 'I9kPixelPanel',
  section: 'content',
  summary:
    'The pixel box around something a lesson gives the learner to take away: a prompt, code, a link, a note, a quiz or a file. A 2px line with stepped corners, a bar with a name and one button, and an optional body. Green with a solid shadow for the one to act on, gray for the rest.',
  agentPrompt: `Use I9kPixelPanel from @9klabs/design for the box of a lesson's prompt, code, link, note, quiz or file (a pixel accent, see Foundations, Pixel accents).

import { I9kButton, I9kPixelIcon, I9kPixelPanel } from '@9klabs/design';

Props:
- tone?: 'neutral' | 'primary' (default 'neutral') — gray, or green over a solid pixel shadow for the one to act on.
- as?: string | Component (default 'div') — the root element, such as 'li' in a list.

Slots:
- bar — what the box holds: an I9kPixelIcon and a name.
- action — one small I9kButton at the bar's inline end.
- default — the body. Leave it out for a box that is only its bar.

Behavior: the box follows the reading direction, its shadow included. In the green bar, text and the focus ring turn white. It has no role or heading of its own.

IMPORTANT: it is a pixel accent for what a lesson holds, not a general panel. For any other box use I9kPanel. Buttons inside it are I9kButton, never a pixel look of their own.

Usage:
<I9kPixelPanel tone="primary">
  <template #bar><I9kPixelIcon name="prompt" /> prompt.md</template>
  <template #action><I9kButton size="sm">Copy</I9kButton></template>
  Save the current state as a commit.
</I9kPixelPanel>`,
  gotchas: [
    'A name too long for the bar wraps under the icon, and the button under the name. To keep a long name beside the icon, give it `flex: 1 1 0`.',
    'Use `tone="primary"` for the prompt a learner should act on, not for every box on the page.',
    'The corners are a `clip-path`, which also cuts a `box-shadow` or an outline drawn past the line. The bar leaves 8px around its button, enough for the 6px focus ring of `I9kButton`.',
    'For code that scrolls sideways edge to edge, set `--i9k-pixel-panel-padding: 0` on the panel and pad the `<pre>` itself.',
  ],
  demos: [
    {
      label: 'What a lesson gives',
      code: `<div style="display: grid; gap: var(--spacing-6)">
  <I9kPixelPanel tone="primary">
    <template #bar><I9kPixelIcon name="prompt" /><strong>prompt.md</strong></template>
    <template #action><I9kButton size="sm">Copy</I9kButton></template>
    Save the current state as a commit.
  </I9kPixelPanel>
  <I9kPixelPanel>
    <template #bar><I9kPixelIcon name="note" /><strong>Note</strong></template>
    Save your work before any big change.
  </I9kPixelPanel>
  <I9kPixelPanel>
    <template #bar><I9kPixelIcon name="file" /><strong>checklist.pdf</strong></template>
    <template #action><I9kButton size="sm">Download</I9kButton></template>
  </I9kPixelPanel>
</div>`,
    },
    {
      label: 'Arabic',
      code: `<I9kPixelPanel tone="primary" dir="rtl" lang="ar">
  <template #bar><I9kPixelIcon name="quiz" /><strong>اختبار قصير</strong></template>
  <template #action><I9kButton size="sm">ابدأ الاختبار</I9kButton></template>
  سؤال واحد عن اللي فات.
</I9kPixelPanel>`,
    },
  ],
};
