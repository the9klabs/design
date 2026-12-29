# Accent-Coloured Words in Headings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `I9kPageHeader` and `I9kSectionHeading` set a phrase marked `*like this*` in their `title` in the accent colour, readable in both themes, in Arabic, and on the green section.

**Architecture:** A pure function splits a title into plain and accent segments. An internal component, `I9kAccentText`, renders those segments (accent ones as `<em>`) and owns the one shared style, which reads a new themed token, `--accent-text-color`. Each heading swaps its `{{ title }}` interpolation for that component and changes nothing else.

**Tech Stack:** Vue 3 SFCs, TypeScript, scoped CSS, Vitest with Vue Test Utils, pnpm.

**Spec:** `docs/superpowers/specs/2026-12-29-heading-accent-design.md`
Intent-Issue: #56 — https://github.com/the9klabs/design/issues/56

## Global Constraints

- No `v-html` anywhere. Markup in a title stays visible text.
- No existing prop, class, selector or test case is removed, renamed or edited. New tests and stories are appended.
- `I9kSectionHeading.vue` and `I9kPageHeader.vue` change in exactly two places each: one `import` line and the `{{ title }}` interpolation. No new prop, no new class on the heading, no change to their `<style>` blocks. (#55 edits `I9kSectionHeading.vue` in parallel; this keeps any conflict to a keep-both merge of the template lines around the heading.)
- `I9kAccentText` is not exported from `src/index.ts`.
- No regular-expression lookbehind (`(?<!…)`, `(?<=…)`) in `src/`.
- Emphasis is colour only: `font-style: normal`, in every language.
- `--accent-text-color` reaches 4.5:1 on `--theme-bg-color`, `--surface-color` and `--surface-raised-color` in both themes, and on the bare green inside `I9kSection variant="primary"`. Keep hue 23 and saturation 98%.
- Conventional Commits; Prettier (`pnpm run format` on touched files); newly written copy has no em dashes.
- Work in this worktree only. Do not edit `dist/`.

## Review Focus

1. A code-like title (`2*3*4`, `*args and **kwargs`, `*.md and *.txt`) must render exactly as typed. Test in Task 1.
2. HTML in a title (`<b>x</b> *y*`) must render as text, never as an element. Test in Task 3.
3. A title with no mark must render the same heading text as before; the existing test cases must pass unedited. Checked in Task 3, Step 5.
4. The emphasised word on the green section must be readable. Test in Task 2.
5. An Arabic title (`عملي، *مش كلام*`) must split on the same rule, with the Arabic comma left outside the phrase. Test in Task 1.

---

### Task 1: `splitAccentText`

**Files:**

- Create: `src/utils/accentText.ts`
- Test: `tests/accentText.test.ts`

**Interfaces:**

- Produces: `export interface AccentSegment { text: string; accent: boolean }` and `export function splitAccentText(text: string): AccentSegment[]`

- [ ] **Step 1: Write the failing test** in `tests/accentText.test.ts`

```ts
import { describe, expect, it } from 'vitest';

import { splitAccentText } from '../src/utils/accentText';

const plain = (text: string) => ({ text, accent: false });
const accent = (text: string) => ({ text, accent: true });

describe('splitAccentText', () => {
  it('returns a title without marks as one plain segment', () => {
    expect(splitAccentText('Speaking')).toEqual([plain('Speaking')]);
    expect(splitAccentText('')).toEqual([]);
  });

  it('splits out a marked phrase and drops its asterisks', () => {
    expect(splitAccentText('Not talk. *Numbers.*')).toEqual([
      plain('Not talk. '),
      accent('Numbers.'),
    ]);
    expect(splitAccentText('*Ship* it')).toEqual([accent('Ship'), plain(' it')]);
    expect(splitAccentText('*a*')).toEqual([accent('a')]);
    expect(splitAccentText('Built with *real engineering* judgment')).toEqual([
      plain('Built with '),
      accent('real engineering'),
      plain(' judgment'),
    ]);
  });

  it('splits out every marked phrase', () => {
    expect(splitAccentText('*a* and *b*')).toEqual([accent('a'), plain(' and '), accent('b')]);
    expect(splitAccentText('*a* *b*')).toEqual([accent('a'), plain(' '), accent('b')]);
  });

  it('handles Arabic', () => {
    expect(splitAccentText('عملي، *مش كلام*')).toEqual([plain('عملي، '), accent('مش كلام')]);
  });

  it.each([
    '2*3*4',
    '5 * 3 * 2',
    '*args and **kwargs',
    '*.md and *.txt',
    '**word**',
    '***',
    'a * b',
    '*Numbers*.',
    '* spaced *',
    'x*y* z',
  ])('leaves %s as typed', (title) => {
    expect(splitAccentText(title)).toEqual([plain(title)]);
  });
});
```

- [ ] **Step 2: Run it and see it fail**

Run: `pnpm exec vitest run tests/accentText.test.ts`
Expected: FAIL, cannot resolve `../src/utils/accentText`.

- [ ] **Step 3: Implement `splitAccentText` in `src/utils/accentText.ts`**

The rule (spec, "Marking the word"): the opening `*` starts the title or follows whitespace; the closing `*` ends the title or is followed by whitespace; between them no `*`, and neither end is whitespace. Without lookbehind, match the leading whitespace as a group and put it back into the plain segment, for example with `/(^|\s)\*([^\s*](?:[^*]*[^\s*])?)\*(?=\s|$)/g` and `matchAll`. Drop empty-text segments.

- [ ] **Step 4: Run it and see it pass**

Run: `pnpm exec vitest run tests/accentText.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/utils/accentText.ts tests/accentText.test.ts
git commit -m "feat: add splitAccentText for marked heading phrases"
```

---

### Task 2: `--accent-text-color`, in both themes and on the green section

**Files:**

- Modify: `src/styles/tokens.css` (the `html, html.light` block and the `html.dark` block, each directly after `--primary-text-color`)
- Modify: `src/components/I9kSection.vue` (the rule `.i9k-section--primary > :is(.i9k-section__header, .i9k-section__body)`)
- Modify: `showcase/pages/foundations/tokens.md` (the sentence about the orange accent, near line 39)
- Test: `tests/themeStyles.test.ts`, `tests/I9kExistingComponentStyles.test.ts`

**Interfaces:**

- Produces: the CSS custom property `--accent-text-color`, defined for light and dark, remapped inside the primary section. Task 3 reads it.

- [ ] **Step 1: Write the failing tests**

In `tests/themeStyles.test.ts`, in the contrast test, add `'--accent-text-color'` to the foreground list that already holds `'--theme-text-color'`, `'--text-color-light'`, `'--error-color'`, `'--success-color'` (each must reach 4.5 on the three backgrounds). That test is `it.each(['light', 'dark'])('keeps semantic text and controls legible in %s mode', …)`, so the one added line covers both themes.

In `tests/I9kExistingComponentStyles.test.ts`, in `'keeps the text on every primary I9kSection surface at WCAG AA contrast'`, add to `pairs`:

```ts
['--accent-text-color', null, 4.5],
```

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm exec vitest run tests/themeStyles.test.ts tests/I9kExistingComponentStyles.test.ts`
Expected: FAIL (the token is unresolved, or `tokens.css defines no --accent-text-color`).

- [ ] **Step 3: Add the token and the remap**

- `tokens.css`, light block: `--accent-text-color: hsl(23 98% 38%);`
- `tokens.css`, dark block: `--accent-text-color: hsl(23 98% 50%);`
- `I9kSection.vue`, remap rule: `--accent-text-color: color-mix(in srgb, var(--accent-color) 30%, var(--white-color));`

If a value misses 4.5:1, move its lightness by the smallest whole step that passes (darker in light, lighter in dark); for the mix, lower 30% in steps of 5. Note: the section test's `tokenValue()` returns the first `--accent-text-color` it finds in `tokens.css`, but the remap is read from the section's own rule, so the pair above tests the mix, not the theme value.

- [ ] **Step 4: Run the token and contrast suites**

Run: `pnpm exec vitest run tests/themeStyles.test.ts tests/I9kExistingComponentStyles.test.ts tests/showcaseColorTokens.test.ts tests/I9kComponentContracts.test.ts`
Expected: PASS. `showcaseColorTokens` extracts tokens from `tokens.css`; if it fails, it names what its extraction needs, and that is the only reason to touch `showcase/` code here.

- [ ] **Step 5: Document the token** in `showcase/pages/foundations/tokens.md`: one sentence beside the orange accent saying `--accent-text-color` is the orange tuned for text in each theme (4.5:1), used for the emphasised phrase in headings.

- [ ] **Step 6: Commit**

```bash
git add src/styles/tokens.css src/components/I9kSection.vue showcase/pages/foundations/tokens.md tests/themeStyles.test.ts tests/I9kExistingComponentStyles.test.ts
git commit -m "feat: add the accent text color token"
```

---

### Task 3: `I9kAccentText`, wired into both headings, with docs

**Files:**

- Create: `src/components/I9kAccentText.vue`
- Modify: `src/components/I9kSectionHeading.vue`, `src/components/I9kPageHeader.vue` (import plus the interpolation only)
- Modify: `stories/I9kSectionHeading.stories.ts`, `stories/I9kPageHeader.stories.ts`
- Modify: `showcase/registry/I9kSectionHeading.ts`, `showcase/registry/I9kPageHeader.ts`
- Modify: `showcase/pages/foundations/rtl-and-arabic.md`, `AGENTS.md`
- Test: `tests/I9kSectionHeading.test.ts`, `tests/I9kPageHeader.test.ts`

**Interfaces:**

- Consumes: `splitAccentText(text: string): AccentSegment[]` from `src/utils/accentText.ts` (Task 1); `--accent-text-color` (Task 2).
- Produces: `I9kAccentText`, prop `text: string`, rendering a fragment: plain segments as text, accent segments as `<em class="i9k-accent-text">`.

- [ ] **Step 1: Write the failing tests.** Append one case to each existing `describe`; leave the existing case as it is.

`tests/I9kSectionHeading.test.ts`:

```ts
it('sets a marked phrase of the title in the accent element', () => {
  const wrapper = mount(I9kSectionHeading, {
    props: { title: 'Not talk. *Numbers.* <b>x</b>' },
  });

  const title = wrapper.get('h2');
  expect(title.text()).toBe('Not talk. Numbers. <b>x</b>');
  expect(title.findAll('em')).toHaveLength(1);
  expect(title.get('em.i9k-accent-text').text()).toBe('Numbers.');
  expect(title.find('b').exists()).toBe(false);
});
```

`tests/I9kPageHeader.test.ts`: the same case with `I9kPageHeader`, `wrapper.get('h1')`, plus one for Arabic:

```ts
it('sets a marked Arabic phrase in the accent element', () => {
  const wrapper = mount(I9kPageHeader, { props: { title: 'عملي، *مش كلام*' } });

  expect(wrapper.get('h1').text()).toBe('عملي، مش كلام');
  expect(wrapper.get('h1 em.i9k-accent-text').text()).toBe('مش كلام');
});
```

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm exec vitest run tests/I9kSectionHeading.test.ts tests/I9kPageHeader.test.ts`
Expected: the new cases FAIL (no `em`, asterisks in the text); the existing cases PASS.

- [ ] **Step 3: Create `src/components/I9kAccentText.vue`**

`<script setup lang="ts">` with `defineProps<{ text: string }>()` and a computed `splitAccentText(props.text)`. Template: a `v-for` over the segments, `<em v-if="segment.accent" class="i9k-accent-text">` or the text, with no whitespace added between segments (the heading's text must equal the title minus the marks). Style, exactly:

```vue
<style scoped>
.i9k-accent-text {
  color: var(--accent-text-color);
  font-style: normal;
}
</style>
```

- [ ] **Step 4: Wire the headings.** In each of `I9kSectionHeading.vue` and `I9kPageHeader.vue`: add `import I9kAccentText from './I9kAccentText.vue';` to the script, and replace the `{{ title }}` interpolation inside the heading `<component>` with `<I9kAccentText :text="title" />`. Nothing else in either file.

- [ ] **Step 5: Run the suite**

Run: `pnpm test`
Expected: PASS, including the unedited existing heading cases, `tests/I9kScopedStyles.test.ts`, `tests/showcaseRegistry.test.ts` (the internal component needs no registry entry, as with `I9kNinoSkyWinter`) and the Arabic page-title rule in `tests/I9kExistingComponentStyles.test.ts`.

- [ ] **Step 6: Stories.** Append to each stories file one story named `AccentPhrase`: `I9kSectionHeading` with `title: 'Not talk. *Numbers.*'`; `I9kPageHeader` with `title: 'Practical AI from someone who *ships.*'`.

- [ ] **Step 7: Showcase registry**, both entries:
  - `agentPrompt`: change the `title` prop line to say a phrase wrapped in single asterisks is set in the accent colour (`title="Not talk. *Numbers.*"`), that the marks must have whitespace or the title's edge outside them and punctuation inside them, and that everything else, HTML included, is plain text.
  - `gotchas`: in `I9kSectionHeading`, replace the first gotcha (it says rich markup is impossible) with: title and description are plain strings, not slots; the one exception is a `*phrase*` in `title`, set in the accent colour. Add to both entries: the asterisks are only removed by these components, so a marked string reused elsewhere (a page `<title>`, a meta tag) shows them.
  - `demos`: add `{ label: 'Accent phrase', code: ... }` with the story's title, and in `I9kPageHeader` a second, Arabic one: `<div dir="rtl" lang="ar"><I9kPageHeader title="عملي، *مش كلام*" :level="2" /></div>`.

- [ ] **Step 8: Guides.**
  - `showcase/pages/foundations/rtl-and-arabic.md`: a short paragraph: a heading's accent phrase is colour only in every language, never italic, because the Arabic faces have no italic; with a one-line example.
  - `AGENTS.md`, "Component conventions worth knowing": one bullet: `I9kPageHeader` and `I9kSectionHeading` set a `*phrase*` in `title` in the accent colour; the rule is `splitAccentText` (`src/utils/accentText.ts`), the element and its one style are `I9kAccentText.vue` (internal, not exported), the colour is `--accent-text-color`, which `I9kSection variant="primary"` remaps to a pale tint; a heading that should support it renders `I9kAccentText` in place of its title text.

- [ ] **Step 9: Run the full pipeline**

Run: `pnpm run format && pnpm run check`
Expected: PASS. `check` builds the library, so `scripts/check-dist.mjs` confirms `dist/components/I9kAccentText.js` and its stylesheet exist and that both headings' modules reach it.

- [ ] **Step 10: Look at it.** In `pnpm run storybook`, open both `AccentPhrase` stories in light and dark, and with `dir="rtl" lang="ar"` for the Arabic title; then a marked `I9kSectionHeading` inside `<I9kSection variant="primary">`. The phrase is orange, upright, and readable in all four. Capture screenshots for the pull request.

- [ ] **Step 11: Commit**

```bash
git add src/components/I9kAccentText.vue src/components/I9kSectionHeading.vue src/components/I9kPageHeader.vue tests/I9kSectionHeading.test.ts tests/I9kPageHeader.test.ts stories/I9kSectionHeading.stories.ts stories/I9kPageHeader.stories.ts showcase/registry/I9kSectionHeading.ts showcase/registry/I9kPageHeader.ts showcase/pages/foundations/rtl-and-arabic.md AGENTS.md
git commit -m "feat: support an accent-coloured phrase in headings"
```

## Follow-ups outside this repository

- Before release, query 9k.school's lesson titles for a standalone `*word*` (spec, Decisions).
- The sites adopt the mark in their own locale strings; a marked string reused in a page `<title>` needs its asterisks stripped there.
