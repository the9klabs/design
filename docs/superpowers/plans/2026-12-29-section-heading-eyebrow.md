# Section Heading Eyebrow Implementation Plan

Intent-Issue: #55 — https://github.com/the9klabs/design/issues/55

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `I9kSectionHeading` can show a short eyebrow label above its title, readable in both themes, in RTL and Arabic, and inside a primary `I9kSection`.

**Architecture:** One optional text prop, `eyebrow`, rendered as a `<p>` that is a sibling before the heading element. Its look lives in the component's own scoped CSS, in a token the primary section already remaps. Nothing existing is rewritten: the change only adds lines.

**Tech Stack:** Vue 3.5 SFC, TypeScript, scoped CSS, Vitest + Vue Test Utils, Storybook, the VitePress showcase registry.

**Spec:** none. Brainstorming sized this as a small change, so the short design below stands in for it.

## Short design

`I9kSectionHeading` gets `eyebrow?: string | null` (default `null`). When it has text, the component renders `<p class="section-heading-eyebrow">` above the heading: small, monospace, uppercase, letter-spaced, in the muted text colour. Without it, the markup is exactly today's.

### Approaches considered

1. **A text prop on `I9kSectionHeading` (picked).** Matches `title` and `description`, which are text props, and the registry's stated gotcha that the component takes no rich markup. One line for a consumer.
2. **An `eyebrow` slot.** Lets a consumer drop in a badge or an icon, but then each site styles its own eyebrow again, which is the duplication the issue wants gone. Nobody asked for rich content.
3. **A separate `I9kEyebrow` component.** Reusable by `I9kPageHeader` and heroes, but it is a new export, registry entry and story for a pattern with one confirmed home. Worth it only once a second component needs the same label.

### Questions answered on the owner's behalf

The run was unattended, so these are the planner's calls, not the owner's.

| Question                           | Answer                                                                                                  | Why                                                                                                                                                                                                                  | Cost if wrong                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Monospace or the body font?        | Monospace (`--font-mono`) for Latin; the Arabic body font (`--font-arabic-sans`) under `:lang(ar)`.     | The issue's reference is a monospace label, and `tokens.css` describes `--font-mono` as the pixel accent for identifiers. The same comment says it has no Arabic glyphs, so Arabic would fall to a system monospace. | One `font-family` declaration to change.                                                         |
| Is "//" style or text?             | Text. The component adds no prefix; a site that wants it writes `eyebrow="// Proof"`.                   | It is one site's flourish. As style it would be read aloud by screen readers, would need mirroring in RTL, and would be forced on the sites that do not use it.                                                      | A later `::before` or prop adds it; sites that typed it would then remove it from their strings. |
| Should `I9kPageHeader` get it too? | Not in this change.                                                                                     | The issue's outcome names `I9kSectionHeading` only, and `I9kPageHeader` already has a `subtitle` slot.                                                                                                               | A follow-up issue; if it lands, approach 3 becomes the way to share the style.                   |
| Slot or prop?                      | Prop.                                                                                                   | See approaches.                                                                                                                                                                                                      | Adding a slot later is additive.                                                                 |
| Which element?                     | A `<p>` before the heading, outside it.                                                                 | Inside the `<h*>` it would join the heading's accessible name and its anchor text; as a heading of its own it would add a level to the outline.                                                                      | Moving one template line.                                                                        |
| Uppercase?                         | Yes, in CSS (`text-transform`), so the source string and what a screen reader gets keep their own case. | Matches the reference and `I9kBadge`.                                                                                                                                                                                | One declaration.                                                                                 |
| Colour?                            | `--text-color-light`.                                                                                   | It passes AA in both themes, and the primary `I9kSection` remaps it and tests its contrast. `--accent-color` is not remapped there.                                                                                  | One declaration.                                                                                 |

Not verified: the issue says the9klabs.com builds its own eyebrow badge (`home.eyebrow`). The local checkout of that site has no match for `eyebrow`, so this design does not claim to match that badge's look.

## Global Constraints

- Add lines only. Issue #56 (an accent word inside the title) changes the same component in parallel: do not reformat, reorder or rewrite the existing prop lines, the `<component :is>` heading, or the existing CSS rules. The one-line defaults object (`{ description: null, id: null, level: 2 }`) must gain `eyebrow: null`; a conflict there with #56 is expected and trivial.
- Class name is `section-heading-eyebrow`, following the component's existing `section-heading-*` names.
- Scoped styles only. No new token, no new export, no new global rule, no new dependency.
- No `I9kPageHeader` change and no "//" prefix in the component.
- Conventional Commits. Do not edit or commit `dist/`, `storybook-static/` or `showcase-dist/`.

## Review Focus

1. **Arabic text in the eyebrow:** it must be set in the Arabic body font with no letter spacing, since spacing breaks the joined letters. Source-text test in Task 1, and the RTL story.
2. **An empty string (`eyebrow=""`), which a CMS field sends:** no empty `<p>` and no stray gap above the title. Test in Task 1.
3. **Inside `I9kSection variant="primary"`:** the label stays readable on the green. Covered by the colour token choice; test in Task 1 pins the token.
4. **A long eyebrow on a phone:** it wraps instead of widening the page. No `white-space: nowrap`; checked by eye in Task 2.
5. **The heading's accessible name and anchor:** `id` stays on the heading and the heading's text is the title alone. Test in Task 1.

---

### Task 1: The `eyebrow` prop

**Files:**

- Modify: `src/components/I9kSectionHeading.vue`
- Test: `tests/I9kSectionHeading.test.ts`

**Interfaces:**

- Produces: prop `eyebrow?: string | null` (default `null`); element `p.section-heading-eyebrow`, the first child of `.section-heading`, rendered only when `eyebrow` is a non-empty string.

- [ ] **Step 1: Write the failing tests**

Add to the existing `describe` in `tests/I9kSectionHeading.test.ts`, leaving the existing test as it is. Add `import { readFileSync } from 'node:fs';` if the file does not have it.

```ts
it('renders the eyebrow above the heading, outside it', () => {
  const wrapper = mount(I9kSectionHeading, {
    props: { title: 'Books', eyebrow: 'Reading', id: 'books' },
  });

  const eyebrow = wrapper.get('p.section-heading-eyebrow');
  expect(eyebrow.text()).toBe('Reading');
  expect(wrapper.element.firstElementChild).toBe(eyebrow.element);

  const title = wrapper.get('h2');
  expect(title.text()).toBe('Books');
  expect(title.attributes('id')).toBe('books');
});

it.each([undefined, null, ''])('renders no eyebrow for %s', (eyebrow) => {
  const wrapper = mount(I9kSectionHeading, { props: { title: 'Books', eyebrow } });

  expect(wrapper.find('.section-heading-eyebrow').exists()).toBe(false);
  expect(wrapper.element.firstElementChild?.tagName).toBe('H2');
});

it('sets the eyebrow in a remapped colour, and in the Arabic font without spacing', () => {
  const source = readFileSync('src/components/I9kSectionHeading.vue', 'utf8');
  const rule = (selector: string) => source.slice(source.indexOf(`${selector} {`)).split('}')[0];

  expect(rule('.section-heading-eyebrow')).toContain('color: var(--text-color-light)');
  expect(rule('.section-heading-eyebrow')).not.toContain('nowrap');
  const arabic = rule('.section-heading-eyebrow:where(:lang(ar), .i9k-arabic *)');
  expect(arabic).toContain('font-family: var(--font-arabic-sans)');
  expect(arabic).toContain('letter-spacing: 0');
});
```

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm exec vitest run tests/I9kSectionHeading.test.ts`
Expected: the three new tests FAIL (no `.section-heading-eyebrow`); the existing test passes.

- [ ] **Step 3: Add the prop, the element and the styles in `src/components/I9kSectionHeading.vue`**

- Prop, added as a new line after `level`, with a JSDoc comment (the showcase's props table is extracted from the source): `eyebrow?: string | null;`, described as "A short label above the title, such as the section's name on a long page. Shown in uppercase."; add `eyebrow: null` to the defaults.
- Template, a new line directly above the `<component :is>` heading: `<p v-if="eyebrow" class="section-heading-eyebrow">{{ eyebrow }}</p>`.
- Styles, two new rules placed after `.section-heading-description` and before the `@media` block, in this order (the Arabic rule adds no specificity, so it must come second):

```css
.section-heading-eyebrow {
  margin: 0 0 var(--spacing-4);
  color: var(--text-color-light);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.5;
  text-transform: uppercase;
}
/* The mono stack has no Arabic glyphs, and spacing pulls joined letters apart. */
.section-heading-eyebrow:where(:lang(ar), .i9k-arabic *) {
  font-family: var(--font-arabic-sans);
  letter-spacing: 0;
}
```

- [ ] **Step 4: Run the tests and see them pass**

Run: `pnpm exec vitest run tests/I9kSectionHeading.test.ts tests/I9kScopedStyles.test.ts tests/I9kExistingComponentStyles.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/I9kSectionHeading.vue tests/I9kSectionHeading.test.ts
git commit -m "feat: add an eyebrow label to I9kSectionHeading"
```

### Task 2: Story, docs entry and the full check

**Files:**

- Modify: `stories/I9kSectionHeading.stories.ts`
- Modify: `showcase/registry/I9kSectionHeading.ts`

**Interfaces:**

- Consumes: the `eyebrow` prop from Task 1.

- [ ] **Step 1: Add two stories** after `Default`, leaving `Default` unchanged

- `WithEyebrow`: `args: { eyebrow: 'Talks' }`.
- `WithEyebrowArabic`: `args: { eyebrow: 'المحاضرات', title: 'الدورات', description: 'جلسات عملية عن بناء البرمجيات بالـAI.' }`, with a `render` that wraps the component in `<div lang="ar" dir="rtl">`.

- [ ] **Step 2: Update `showcase/registry/I9kSectionHeading.ts`**

- In `agentPrompt`'s props list, a new line after `level`: `- eyebrow?: string | null (default null) — a short label above the title, shown in uppercase. Any prefix such as "//" is part of the text.`
- In `summary`, change "Heading with an optional description" to "Heading with an optional eyebrow label and description".
- A new gotcha:

  ```ts
  '`eyebrow` is rendered as a paragraph above the heading, not inside it, so it is not part of the heading text or its anchor. The component adds no prefix: write "// Proof" in the text if you want one.',
  ```

- A new demo, appended: label `With an eyebrow`, code `<I9kSectionHeading eyebrow="Talks" title="Speaking" description="Practical sessions grounded in building, shipping, and leading with AI." />`.

- [ ] **Step 3: Look at it**

Run: `pnpm run storybook`, open Components/I9kSectionHeading.
Expected, for `WithEyebrow` and `WithEyebrowArabic`: the label sits above the title on the title's starting edge, in light and dark themes; the Arabic one is right-aligned, joined, and not in a monospace face; at a 375px-wide viewport a long eyebrow wraps and the page does not scroll sideways. Note what was checked for the pull request.

- [ ] **Step 4: Run the whole pipeline**

Run: `pnpm run check`
Expected: PASS (tests, format, lint, types, library build, Storybook build, showcase build).

- [ ] **Step 5: Commit**

```bash
git add stories/I9kSectionHeading.stories.ts showcase/registry/I9kSectionHeading.ts
git commit -m "docs: show the I9kSectionHeading eyebrow in stories and the showcase"
```

## Follow-ups, not part of this plan

- An eyebrow for `I9kPageHeader`, if the owner wants one: a new issue.
- ismail9k.com and the9klabs.com adopt the prop in their own repositories.
