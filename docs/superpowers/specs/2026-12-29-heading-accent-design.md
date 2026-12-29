# Accent-coloured words in headings: design

Intent-Issue: #56 — https://github.com/the9klabs/design/issues/56

Date: 2026-12-29. Written unattended: every decision below is the planner's call, made from the
issue and the code, not something the owner agreed to. Each is listed under "Decisions" with what
it costs if wrong.

## Intent

Headings on our sites are one colour. Setting one word or phrase of a heading in the accent colour
("Not talk. **Numbers.**") pulls the eye to the point of the section. `I9kPageHeader` and
`I9kSectionHeading` take a plain-text `title`, so today a site would have to work around them.

## Goals

- A page or section heading can set a word or phrase in the accent colour.
- One shared look, defined once, readable in the light theme, the dark theme and inside
  `I9kSection variant="primary"` (the green fill).
- It works in Arabic and RTL with no extra work from the consumer.
- The word is marked inside the title string itself, so one translated string carries it and no
  raw HTML is rendered.
- A title without the mark renders exactly as it does today.

## Non-goals

- `description`, `I9kArticleHeader`, `I9kSection`'s own `title` and every other component: their
  text is not parsed.
- A `title` slot or any rich markup in headings.
- Italics, underline, highlight backgrounds, or a choice of colours.
- An escape syntax for a literal pair of asterisks.
- A helper that strips the marks for reuse elsewhere (a page `<title>`, for example).

## Anti-goals

- No `v-html`. Markup in a title (`<b>x</b>`) must stay visible text.
- No existing prop, class or selector is removed or renamed (the website migration's invariant).
- The emphasised word must never be unreadable: not on the green section, not in either theme.

## How it works

### Marking the word

A phrase wrapped in single asterisks is the accent phrase:

```vue
<I9kSectionHeading title="Not talk. *Numbers.*" />
<I9kPageHeader title="عملي، *مش كلام*" />
```

Rules, implemented once in a pure function `splitAccentText(text)` in `src/utils/accentText.ts`
that returns the ordered segments `{ text: string; accent: boolean }[]`:

- A phrase opens with a `*` that starts the title or follows whitespace, and closes with a `*`
  that ends the title or is followed by whitespace. Between them: no `*`, and neither the first
  nor the last character is whitespace (one character is enough).
- Sentence punctuation (`. , ! ? : ; …` and the Arabic `، ؛ ؟`) may stand between the closing `*`
  and that whitespace or end. Inside the marks it takes the accent colour (`*Numbers.*`); after
  them it keeps the heading's (`هل *نحتاجه*؟`).
- Invisible direction marks (U+200E, U+200F, U+061C), common in pasted Arabic, may sit outside
  either mark.
- A title may hold several phrases; each is emphasised (`*a* and *b*`, `*a* *b*`).
- Anything else is literal and renders exactly as typed: `2*3*4`, `5 * 3 * 2`,
  `*args and **kwargs`, `*.md and *.txt`, `**word**`, `***`, a lone `*`.
- The asterisks of a matched pair are not rendered. Empty-text segments are dropped. A title
  with no phrase returns one plain segment holding the whole title.
- Do not use a regular-expression lookbehind: Safari before 16.4 fails to parse the whole module.
- The asterisk needs no escaping in JSON, and vue-i18n leaves it alone: `Not talk. *Numbers.*`
  and `*Ship* it`, run through the vue-i18n installed in ismail9k.com, came back unchanged.

The boundary rule exists because titles are not only locale strings: 9k.school passes lesson
titles from its database to `I9kPageHeader`, and a programming lesson may be called `2*3*4` or
`*args and **kwargs`. Those two stay as typed, but not every code-like title does: any title that
fits the rule is parsed, such as `*args* explained`, `SELECT * FROM *t* x`, `5 *3 = 15* ok` or
`*nix and BSD*`. It loses those asterisks and its author has no way to keep them. That is the
accepted remainder, and both components' gotchas say so.

### Rendering

A new internal component, `src/components/I9kAccentText.vue`, takes one prop, `text: string`, and
renders the segments as a fragment: plain segments as text, accent segments as
`<em class="i9k-accent-text">`. It is not exported from `src/index.ts` (like
`I9kNinoSkyWinter.vue`), so it needs no showcase registry entry. It owns the one shared style in
its own `<style scoped>`:

```css
.i9k-accent-text {
  color: var(--accent-text-color);
  /* `:lang(ar)` in fonts.css matches this element itself, so it would not inherit by default. */
  font-family: inherit;
  font-style: normal;
}
```

`I9kPageHeader` and `I9kSectionHeading` each replace the `{{ title }}` interpolation inside their
heading element with `<I9kAccentText :text="title" />`. That is the only change to either
component besides the import: no new prop, no new class on the heading, no change to their
style blocks. #55 adds an eyebrow label to `I9kSectionHeading` in parallel; with no shared prop
or style, the most the two can collide on is the template lines around the heading, a
keep-both merge.

`<em>` is the right element: the phrase is stressed. Screen readers read the title as one run of
text, and the heading's text content is the title without the asterisks.

### The look, in Latin and in Arabic

Colour only, in both scripts. No italics: the Thmanyah Arabic faces have no italic, a synthesised
slant is wrong for Arabic, and one look in both languages is the issue's stated outcome.
`font-style: normal` cancels the browser's default italic for `<em>`. Weight, size and font come
from the heading. The font has to be inherited explicitly: the `:lang(ar)` rule in `fonts.css`
matches every element directly, so without `font-family: inherit` an Arabic phrase would be set in
the body's sans face inside a heading set in the display face.

### The colour

A new themed token, `--accent-text-color`, next to `--primary-text-color` in `tokens.css`: the
brand orange (`--accent-color`, `hsl(23 98% 46%)`) adjusted per theme so text in it reaches WCAG
AA (4.5:1) on that theme's `--theme-bg-color`, `--surface-color` and `--surface-raised-color`.
The brand orange itself is about 3.4:1 on the light background and just under 4.5:1 on the dark
raised surface, so:

- light: `hsl(23 98% 38%)` (about 4.7:1 on the light background)
- dark: `hsl(23 98% 50%)` (about 5:1 on the dark raised surface)

Keep hue 23 and saturation 98%. If a value misses 4.5:1 when the test computes it, move its
lightness the smallest whole step that passes (darker in light, lighter in dark).

Inside `I9kSection variant="primary"` the orange is about 2:1 on the green, so the section's
existing remap rule (`.i9k-section--primary > :is(.i9k-section__header, .i9k-section__body)`)
also sets `--accent-text-color` to a pale tint of the orange:
`color-mix(in srgb, var(--accent-color) 30%, var(--white-color))`. It must reach 4.5:1 on the
bare green; lower the 30% in steps of 5 if the test says it does not. The word then reads as a
warm tint beside the white heading text.

## Tests

- `tests/accentText.test.ts`: the rules above, case by case, for `splitAccentText`.
- `tests/I9kSectionHeading.test.ts` and `tests/I9kPageHeader.test.ts`: new cases appended (the
  existing cases stay untouched, and still pass): a marked title renders the phrase in
  `em.i9k-accent-text`, the heading's text has no asterisks, and `<b>x</b>` in a title is text.
- `tests/themeStyles.test.ts`: `--accent-text-color` joins the foregrounds held to 4.5:1 on the
  three backgrounds, in both themes.
- `tests/I9kExistingComponentStyles.test.ts`: a row `['--accent-text-color', null, 4.5]` in the
  primary-section contrast pairs.
- `tests/showcaseColorTokens.test.ts` already requires every colour in `tokens.css` to be
  documented; the showcase extracts tokens from the file, so adjust only if it fails.

## Docs

- Showcase registry entries for both components: the mark in the agent prompt, a demo, and the
  gotchas (the `I9kSectionHeading` entry says rich markup is impossible: reword it; asterisks are
  visible if the same string is reused outside these components, such as in a page `<title>`).
- Stories: one new story per component.
- `showcase/pages/foundations/rtl-and-arabic.md`: a line that the emphasis is colour only, with an
  Arabic example. `showcase/pages/foundations/tokens.md`: `--accent-text-color` beside the orange.
- `AGENTS.md`, "Component conventions worth knowing": one bullet (the mark, `I9kAccentText`,
  the token and its remap in the green section).

## Approaches

1. **Marks inside the string (chosen).** `title="Not talk. *Numbers.*"`. One translated string
   carries the emphasis, a translator moves the asterisks with the word, and neither component
   gets a new prop. Costs: a title that already holds a whole phrase between asterisks changes,
   and a consumer that reuses the string elsewhere sees the asterisks. A search of the
   locale, data and page files of ismail9k.com and of 9k.school's app found no such pair;
   9k.school's lesson titles live in its database and were not checked. the9klabs.com uses
   the headings in 8 page files on its main branch, and a search of its Vue and JSON files found
   no such pair.
2. **A second prop naming the phrase.** `title="Not talk. Numbers." accent="Numbers."`. The title
   stays plain text everywhere. Costs: two translation keys that must stay in step (a translator
   who rewords one silently loses the emphasis), one phrase only, and a new prop on both
   components, which collides with #55's change to `I9kSectionHeading`.
3. **A `title` slot.** `<template #title>Not talk. <em>Numbers.</em></template>`. The most
   flexible. Costs: translated strings need vue-i18n's `<i18n-t>` component or `v-html` at every
   call site, which is the workaround the issue wants gone, and a slot lets any markup into a
   heading.

## Decisions

Each was the planner's call.

| Decision                                                                                                                                                                                                                                                           | Cost if wrong                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mark the phrase with `*…*` in the title string (approach 1).                                                                                                                                                                                                       | Switching to a prop or slot later means editing every marked string on the sites; the parser and tests are thrown away.                                                                                                                                                                     |
| Marked phrases are always parsed, in every title both components receive, including 9k.school lesson titles from its database; no opt-out prop, no escape. The boundary rule keeps many code-like titles literal (`2*3*4`, `*args and **kwargs`), not all of them. | A stored title that fits the rule (`*args* explained`, `*nix and BSD*`) loses its asterisks and turns that phrase orange. Fix: an opt-out prop on both components, which can be added later without breaking anyone. Query the lesson titles for `*` before 9k.school updates this package. |
| Sentence punctuation may follow the closing mark and keeps the heading's colour (`Why *Vue*?`). Changed in review: at first it had to sit inside the marks.                                                                                                        | Slightly more titles match, such as `*args*, explained`. Fix: take the punctuation out of one pattern.                                                                                                                                                                                      |
| Arabic and Latin share one look: colour only, never italic.                                                                                                                                                                                                        | If italics are wanted for Latin, one `font-style` rule scoped away from `:lang(ar)`.                                                                                                                                                                                                        |
| The colour is a new themed token, `--accent-text-color`, tuned to 4.5:1, so the light theme's word is a darker orange than the brand `--accent-color`.                                                                                                             | If the pure brand orange is wanted, set the token to `hsl(23 98% 46%)` and lower the tests to 3:1 (large text only).                                                                                                                                                                        |
| On the green section the word is a pale orange tint, not the orange.                                                                                                                                                                                               | If it reads too weak, the alternative is a different treatment there (underline); one rule in `I9kSection`.                                                                                                                                                                                 |
| An internal `I9kAccentText` component, not exported.                                                                                                                                                                                                               | A site that wants the same emphasis in its own heading cannot import it. Fix: export it and add a registry entry.                                                                                                                                                                           |
| Only `I9kPageHeader` and `I9kSectionHeading` titles are parsed.                                                                                                                                                                                                    | Other headings (`I9kArticleHeader`, `I9kSection`) need one line each later.                                                                                                                                                                                                                 |
| No helper to strip the marks.                                                                                                                                                                                                                                      | A site that reuses a marked title in `<title>` writes its own `replace`.                                                                                                                                                                                                                    |

## Left to the builder

- The exact lightness and mix values, within the rule above (the tests decide).
- Wording of docs, stories and test names.
- Whether `I9kAccentText` renders its segments with `v-for` in a template or a render function.
