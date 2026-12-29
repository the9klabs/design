import type { ShowcaseEntry } from './types';

export const I9kSectionHeadingEntry: ShowcaseEntry = {
  name: 'I9kSectionHeading',
  section: 'content',
  summary:
    'Heading with an optional eyebrow label and description for introducing a section of a page. Use it above any grouped block of content — a card grid, a list, a feature set.',
  agentPrompt: `Use I9kSectionHeading from @9klabs/design to introduce a page section.

import { I9kSectionHeading } from '@9klabs/design';

Props:
- title: string (required)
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
    'title, description and eyebrow are plain string props, not slots — there is no way to pass rich markup into any of them.',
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
      label: 'With an eyebrow',
      code: `<I9kSectionHeading eyebrow="Talks" title="Speaking" description="Practical sessions grounded in building, shipping, and leading with AI." />`,
    },
  ],
};
