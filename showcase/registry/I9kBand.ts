import type { ShowcaseEntry } from './types';

export const I9kBandEntry: ShowcaseEntry = {
  name: 'I9kBand',
  section: 'layout',
  summary:
    'A neutral full-width band behind a section of a long page. Wrap every other section to pace the page: the fill reaches both viewport edges while the content keeps the page column. It paints only the fill and block padding, and never alternates by itself.',
  agentPrompt: `Use I9kBand from @9klabs/design to put a neutral full-width band behind a section of a long page, from inside the page column. Wrap every other section to pace the page.

import { I9kBand } from '@9klabs/design';

Props:
- as?: string | Component (default 'div'): the rendered root tag or component. Attributes fall through to it, so as="section" with aria-labelledby replaces a page's own <section>.

Emits: none.

Slots: default: the section's content, its heading included.

Behavior: the band's box keeps its parent's width, so inside the page column (I9kPageContainer or I9kContainer) the content keeps the column's edge while the fill reaches both viewport edges, with no horizontal scrollbar. In the light theme the fill is 7% of --theme-text-color over the page, a clear step darker than it, with panels lighter than both. In the dark theme it is --surface-color, a step lighter than the page and the same fill as a resting panel, which keeps its border. Block padding is --spacing-18 (3.25rem). No theme token is re-mapped, so status colors, modals and toasts behave as they do on the page.

Tuning: set --i9k-band-bg (the fill) or --i9k-band-padding (the block padding) from a class of your own on the band.

IMPORTANT: it only paints. It does not alternate by itself, so wrap every other section yourself.

IMPORTANT: the band pads only itself. Give the plain sections between bands block padding of their own, at the top too, or the heading after a band sits against its edge.

IMPORTANT: inside the page column, do not put an I9kContainer in the band, or the gutter comes off twice on a phone. Outside a column, put one inside the band to hold the content.

IMPORTANT: for the green band, use I9kSection with variant="primary" and full-width instead.

Usage:
<I9kBand as="section" aria-labelledby="process-heading">
  <I9kSectionHeading id="process-heading" title="How we work" description="Three steps, one team." />
  <I9kGrid :columns="3">…</I9kGrid>
</I9kBand>`,
  gotchas: [
    'It only paints the fill and block padding; alternate by wrapping every other section yourself.',
    'The band pads only itself. Give the plain sections between bands block padding of their own, at the top too, or the heading after a band sits against its edge.',
    'An ancestor with `overflow: hidden`, `clip` or `auto` cuts the fill off at that ancestor edge, and the fill paints over the background of a non-positioned side column beside the page column.',
    'Inside the page column, do not put an I9kContainer in the band: the gutter comes off twice on a phone. Outside a column, put one inside it.',
    'With `as="section"` it is a region landmark only when named with `aria-labelledby` or `aria-label`.',
    'In the light theme the hover fill is lighter than the band, so a ghost I9kIconButton brightens on hover instead of darkening, and more faintly than on the page.',
    'In the dark theme, a resting panel or control has the same fill as the band and only its border sets it apart, so a borderless `--surface-color` surface disappears. So does the hover fill of a linked I9kTimelineCard, which is `--surface-color` with no border.',
    'In forced colors the fill is dropped, and the section reads as it does without a band.',
    'For the green band, use `I9kSection variant="primary" full-width`. A band placed inside that green section takes its translucent-white re-map.',
  ],
  demos: [
    {
      label: 'Alternating sections',
      code: `<div style="padding-inline: var(--spacing-13)">
  <section aria-labelledby="band-demo-learn" style="padding-block: var(--spacing-13)">
    <I9kSectionHeading id="band-demo-learn" title="What you learn" description="This section sits on the page itself." />
  </section>
  <I9kBand as="section" aria-labelledby="band-demo-process">
    <I9kSectionHeading id="band-demo-process" title="How we work" description="The band reaches the edges; the content keeps its column." />
    <I9kGrid :columns="2">
      <I9kPanel size="sm">Plan the change together.</I9kPanel>
      <I9kPanel size="sm">Build it, then review it.</I9kPanel>
    </I9kGrid>
  </I9kBand>
  <section aria-labelledby="band-demo-next" style="padding-block: var(--spacing-13)">
    <I9kSectionHeading id="band-demo-next" title="What comes next" description="Back on the page, so the new topic stands out." />
  </section>
</div>`,
    },
    {
      label: 'With status and actions',
      code: `<div style="padding-inline: var(--spacing-13)">
  <I9kBand as="section" aria-labelledby="band-demo-workshop">
    <I9kSectionHeading id="band-demo-workshop" title="Join the next workshop" description="Buttons and badges keep their own colors on the band." />
    <I9kCluster>
      <I9kButton variant="primary">Reserve a seat</I9kButton>
      <I9kButton>See the schedule</I9kButton>
      <I9kBadge>Seats available</I9kBadge>
    </I9kCluster>
  </I9kBand>
</div>`,
    },
    {
      label: 'Arabic RTL',
      code: `<div dir="rtl" lang="ar">
  <div style="padding-inline: var(--spacing-13)">
    <I9kBand as="section" aria-labelledby="band-demo-arabic">
      <I9kSectionHeading id="band-demo-arabic" title="بنشتغل إزاي" description="تلات خطوات وفريق واحد." />
      <I9kPanel size="sm">بنفهم المشكلة الأول، وبعدها نبني ونراجع مع بعض.</I9kPanel>
    </I9kBand>
  </div>
</div>`,
    },
  ],
};
