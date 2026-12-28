import type { ShowcaseEntry } from './types';

export const I9kPixelIconEntry: ShowcaseEntry = {
  name: 'I9kPixelIcon',
  section: 'content',
  summary:
    'A small pixel drawing of what a lesson holds: a prompt, code, a file, a quiz, a link, a note, the lock on it, or the check on a finished one. Orange, green or gray, always 24px.',
  agentPrompt: `Use I9kPixelIcon from @9klabs/design to mark what a lesson holds as a pixel accent (see Foundations, Pixel accents).

import { I9kPixelIcon } from '@9klabs/design';

Props:
- name: 'prompt' | 'code' | 'file' | 'quiz' | 'link' | 'note' | 'lock' | 'check' (required)
- tone?: 'accent' | 'primary' | 'neutral' (default 'accent') — orange, green or gray.

Behavior: the drawing is always aria-hidden, so the text beside it must say what it is. No style attribute is rendered, so it works under a strict Content-Security-Policy.

IMPORTANT: it is a pixel accent, not a general icon. For actions and navigation use I9kIcon.

Usage:
<span><I9kPixelIcon name="file" /> 2 files</span>
<span><I9kPixelIcon name="lock" tone="neutral" /> Locked</span>
<span><I9kPixelIcon name="check" tone="primary" /> Completed</span>`,
  gotchas: [
    'It is decorative and has no accessible name: always put words beside it, or in `.sr-only`.',
    'It has one size, 24px, so every pixel stays a whole 2px. Do not resize it with CSS.',
  ],
  demos: [
    {
      label: 'What a lesson holds',
      code: `<I9kCluster>
  <I9kPixelIcon name="prompt" />
  <I9kPixelIcon name="code" />
  <I9kPixelIcon name="file" />
  <I9kPixelIcon name="quiz" />
  <I9kPixelIcon name="link" />
  <I9kPixelIcon name="note" />
  <I9kPixelIcon name="lock" />
  <I9kPixelIcon name="check" />
</I9kCluster>`,
    },
    {
      label: 'Tones',
      code: `<I9kCluster>
  <I9kPixelIcon name="prompt" tone="accent" />
  <I9kPixelIcon name="prompt" tone="primary" />
  <I9kPixelIcon name="prompt" tone="neutral" />
</I9kCluster>`,
    },
  ],
};
