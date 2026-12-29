import type { ShowcaseEntry } from './types';

export const I9kSectionHeadingEntry: ShowcaseEntry = {
  name: 'I9kSectionHeading',
  section: 'content',
  summary:
    'Heading with an optional eyebrow label and description for introducing a section of a page. Use it above any grouped block of content — a card grid, a list, a feature set.',
  agentPrompt: `Use I9kSectionHeading from @9klabs/design to introduce a page section.

import { I9kSectionHeading } from '@9klabs/design';

Props:
- title: string (required). Wrap a phrase in single asterisks to set it in the accent colour (title="Not talk. *Numbers.*"). The marks need whitespace or the title's edge outside them; sentence punctuation may follow the closing mark (title="Why *Vue*?") and then keeps the heading's colour. Everything else, HTML included, is plain text.
- description?: string | null (default null)
- id?: string | null (default null) — set on the rendered heading element, e.g. for an in-page anchor link.
- level?: 2 | 3 | 4 | 5 | 6 (default 2) — the rendered heading level (renders <h{level}>).
- eyebrow?: string | null (default null) — a short label above the title, shown in uppercase. Any prefix such as "//" is part of the text.

Emits: none.

Slots: none — title, description and eyebrow are text-only props, not slots.

IMPORTANT: pick \`level\` to match the surrounding document outline; the component does not infer nesting from context, and the default is h2.

Usage:
<I9kSectionHeading title="Speaking" description="Practical sessions grounded in building, shipping, and leading with AI." />`,
  gotchas: [
    'title, description and eyebrow are plain strings, not slots. The one exception is a `*phrase*` in `title`, which is set in the accent colour; asterisks in the other two show as typed.',
    'Only I9kPageHeader and I9kSectionHeading remove the asterisks: a marked string reused elsewhere, such as a page `<title>` or a meta tag, shows them.',
    'Every title is parsed, one from a database included, and there is no escape or opt-out: `2*3*4` and `*args and **kwargs` stay as typed, but `*nix and BSD*` loses its asterisks and turns orange. Check stored titles for `*` before passing them.',
    '`level` defaults to 2 and is not inferred from context; set it to match the surrounding document outline.',
    '`eyebrow` is rendered as a paragraph above the heading, not inside it, so it is not part of the heading text or its anchor. The component adds no prefix: write "// Proof" in the text if you want one.',
  ],
  demos: [
    {
      label: 'Default',
      code: `<I9kSectionHeading title="Speaking" description="Practical sessions grounded in building, shipping, and leading with AI." />`,
    },
    {
      label: 'Title only, custom level',
      code: `<I9kSectionHeading title="Recent projects" :level="3" />`,
    },
    {
      label: 'Accent phrase',
      code: `<I9kSectionHeading title="Not talk. *Numbers.*" />`,
    },
    {
      label: 'With an eyebrow',
      code: `<I9kSectionHeading eyebrow="Talks" title="Speaking" description="Practical sessions grounded in building, shipping, and leading with AI." />`,
    },
  ],
};
