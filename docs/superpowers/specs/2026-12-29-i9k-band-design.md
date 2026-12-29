# I9kBand: alternating full-width section bands design

Intent-Issue: #57 — https://github.com/the9klabs/design/issues/57

## Intent

Long pages built with `@9klabs/design` are one continuous surface; sections are separated only by
spacing. A contrasting full-width band behind every other section paces a long page and signals
that a new topic starts (mahmoudomar.com does this with stark dark and light bands). This adds the
one piece the package lacks: a wrapper that draws a neutral band behind a section, edge to edge,
in both themes, while the section's content stays in the shared page column.

This run was unattended: every call below was made from the issue and the code, on the owner's
behalf, and none was confirmed by them. "Decisions" lists each with what it costs if wrong.

## What exists today

- `I9kSection variant="primary" full-width` is a green band. It bleeds with a `border-image`
  outset from inside the page column, so it never adds a horizontal scrollbar. It requires a
  `title`, renders its own 1.1rem heading, and re-maps theme tokens for the green.
- The pages the issue names do not use `I9kSection`. the9klabs.com's homepage and
  ismail9k.com `/media` are plain `<section aria-labelledby>` elements inside an
  `I9kPageContainer` (already the column), each opening with `I9kSectionHeading` (title plus
  description). Issues #55 and #56 add an eyebrow label and an accent word to that same heading.
- `I9kContainer`'s docs already show a hand-made neutral band: a `<section>` around the container
  filled with `--surface-sunken-color`. That only works outside the column.

## Goals

- A consumer turns an existing section inside the page column into a band with one wrapper, and
  keeps its heading (`I9kSectionHeading`) and content as they are.
- The fill reaches both viewport edges without a horizontal scrollbar; the content keeps the
  column edge shared with the navbar and footer (issue constraint).
- Works in light and dark, LTR and RTL, server-rendered with no inline style, and under forced
  colors.

## Non-goals

- No automatic alternation. The consumer wraps the sections it wants banded.
- No new fill colours beyond the one neutral band (no accent, inverted or dark-on-light band).
- No change to `I9kSection`, `I9kSectionHeading` (owned by #55 and #56), `I9kContainer` or any
  token value.
- No adoption on the consumer sites; that is their own change after this ships.

## Anti-goals

- A band that hides nested components (panels, buttons, status colours) or drops text below
  WCAG AA.
- A band that changes how any existing page renders. Nothing renders it until a consumer adds it.

## Constraints

- Content stays on the shared page column (`--container-width-md`). The band must therefore work
  from inside the column and must not render an `I9kContainer` of its own (containers do not
  nest).
- Appearance lives in the component's `<style scoped>`; the shared stylesheet gets no component
  rule. Classes use the `i9k-` prefix.
- Every exported component needs a showcase registry entry, a story, and its line in the export
  and scoped-style contract tests.

## Approaches

1. **New `I9kBand` wrapper (chosen).** A slot-only component that paints the neutral fill with
   the same `border-image` outset. It has no heading and no token re-map, so it wraps what the
   pages already have. Costs a new public component (export, registry entry, story, tests) and
   repeats four declarations of the bleed in its own scoped style.
2. **`variant="muted"` on `I9kSection`.** The smallest diff: one more variant on the existing
   bleed rule. Rejected because `I9kSection` requires a `title` and draws its own heading: the
   target pages would have to drop `I9kSectionHeading`, losing its description today and the
   eyebrow and accent word from #55 and #56, or render two headings. Both existing green bands
   on the sites already override that heading's size by hand.
3. **A token and a documented pattern only** (`<section class="band"><I9kContainer>`). Rejected:
   it only works outside the column, and the target pages sit inside `I9kPageContainer`, so each
   site would rebuild the bleed itself.

## Design

### Component

`src/components/I9kBand.vue`, exported from `src/index.ts` as `I9kBand`.

```vue
<I9kBand as="section" aria-labelledby="process-heading">
  <I9kSectionHeading id="process-heading" title="How we work" description="…" />
  <I9kGrid :columns="3">…</I9kGrid>
</I9kBand>
```

- **Props:** `as?: string | Component` (default `'div'`), the same contract as `I9kContainer`.
  Attributes fall through to the root, so `as="section"` with `aria-labelledby` replaces a
  page's own `<section>` one for one.
- **Slots:** `default`. **Emits:** none.
- **Root:** `<component :is="as" class="i9k-band">`. No other class, no inline style.

### Style

```css
.i9k-band {
  --i9k-band-bg: var(--surface-sunken-color);
  --i9k-band-padding: var(--spacing-18);

  padding-block: var(--i9k-band-padding);
  border-image-source: conic-gradient(var(--i9k-band-bg) 0 0);
  border-image-slice: 0 fill;
  border-image-outset: 0 100vw;
}

/* A lighter surface: the sunken step is too faint to see on the dark page. */
:global(.dark .i9k-band) {
  --i9k-band-bg: var(--surface-color);
}

@media (forced-colors: active) {
  .i9k-band {
    border-image-source: none;
  }
}
```

- The fill is the `border-image` alone, with no `background-color` under it, for the reason
  `I9kSection` records: two layers antialias a fractional edge differently and leave a hairline.
  Longhands, because Prettier reads the `//` in the shorthand as a comment.
- The box keeps its parent's width and has no inline padding, so the content's edge is the
  column's edge. Placed outside a column (at viewport width) it still fills edge to edge, and the
  caller puts an `I9kContainer` inside; both placements are valid.
- Padding, not margin, so two bands in a row meet without a strip of page between them, and a
  band's content never touches its edge. A page tunes it with `--i9k-band-padding`, and the fill
  with `--i9k-band-bg`, from its own class on the band.
- Forced colors: the band is decoration, so the fill is dropped and the page reads as it does
  today.

### The fill, in both themes

Light: `--surface-sunken-color`, `hsl(0 0% 96%)` on the 98% page. Dark: `--surface-color`,
`hsl(0 0% 10%)` on the 6% page, which is the issue's "a lighter surface", not an accent tint.

- Changed during the build, after looking at candidates in a browser with real panels and buttons.
  The first design used the sunken token in both themes. In light it reads as a quiet band; in dark
  its 2-point step (8% on 6%, 1.04:1) could hardly be seen.
- Light stays at 96% because one step stronger meets `--surface-hover-color` (94%), and a ghost
  `I9kIconButton` on the band would lose its hover fill.
- In light the order is page, band, panel. In dark a resting panel or control shares the band's
  fill and is told apart by its border (`--border-color`, 25%); hover fills (18%) stay clear,
  except on a linked `I9kTimelineCard`, whose borderless hover fill is `--surface-color` itself and
  so disappears on the dark band.
- A green tint is ruled out: `--selected-bg-color` and `--success-bg-color` are that tint and
  already mean "selected" and "success", and green emphasis belongs to the primary band.
- No theme token is re-mapped, so status colours, modals, tooltips and toasts behave on the band
  as they do on the page.
- Known overlap: in the light theme, components that use `--surface-sunken-color` themselves lose
  that step on the band: the pressed state of every `I9kIconButton` except primary and of every
  `I9kButton` except primary, link and an active filter or page button (transient, and the press
  still moves the button 1px), `I9kChat`'s footer, the floor of `I9kNinoMaze`, and
  `I9kRevealImage`'s placeholder. A light hover fill is also two points from the band where it is
  four from the page, so it reads fainter. In the dark theme, resting `--surface-color` surfaces
  keep only their border, and a linked `I9kTimelineCard` loses its hover fill. The registry
  entry lists these as a gotcha.

### Accessibility

- Text on the band must meet WCAG AA in both themes. A test resolves each theme's
  `--i9k-band-bg`, as the component declares it, against `tokens.css` and checks `--text-color`, `--text-color-light`,
  `--primary-text-color`, `--error-color`, `--warning-color` and `--success-color` at 4.5:1, and
  `--control-border-color` and `--focus-color` at 3:1. If a pair fails, the builder stops and
  reports it; changing a token value is outside this design.
- The band adds no landmark by itself. With `as="section"` it is a region only when the caller
  names it (`aria-labelledby`), as the pages already do.

### Docs

- `showcase/registry/I9kBand.ts`, section `layout`, listed after `I9kContainer`: summary, agent
  prompt, gotchas, and demos (a band between two plain sections; a band holding a heading and
  panels; Arabic RTL). Demos sit in a padded wrapper, as the full-width primary demo does.
- Gotchas to carry: it only paints the fill, alternate by wrapping every other section; an
  ancestor with `overflow: hidden`, `clip` or `auto` cuts the fill at that ancestor's edge
  (ismail9k.com's layout clips at the viewport, which is fine); it paints over the background of
  a non-positioned side column beside the page column; do not put an `I9kContainer` inside a
  band that already sits in the column; the surface overlap above; for the green band use
  `I9kSection variant="primary" full-width`.
- `showcase/pages/foundations/layout.md`: the column section says a band inside the column is
  `I9kBand`, and its first rule keeps the hand-made form for a fill around the container.
- `stories/I9kBand.stories.ts`: default, alternating sections, RTL.
- `AGENTS.md` component conventions and `docs/glossary.md` ("Band") get their entry.
  `docs/decisions.md` records only the owner's own decision from the issue: banded content stays on
  the shared page column. The calls in the table below are not confirmed, so they stay here.

### Tests

- `tests/I9kBand.test.ts`: renders a `div.i9k-band` with its slot; renders the chosen root and
  forwards attributes; server-renders with no `style` attribute.
- `tests/I9kExistingComponentStyles.test.ts`: the bleed is a `border-image` outset of `100vw`
  with `fill`, sourced from `--i9k-band-bg`, with no background colour and no `vw`-sized box; the
  forced-colors rule drops the image; the AA contrast pairs above in both themes.
- `tests/I9kComponentContracts.test.ts` and `tests/I9kScopedStyles.test.ts`: the new export and
  the `i9k-band` scoped block. `tests/showcaseRegistry.test.ts` passes once the entry exists.

## Decisions (made on the owner's behalf)

| Decision                                                                                        | Why                                                                                                                                   | Cost if wrong                                                                                                    |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Build it.                                                                                       | The owner chose to have this issue built, which answers "is this wanted at all".                                                      | None here: nothing renders the band until a site adds it.                                                        |
| A new `I9kBand`, not an `I9kSection` variant.                                                   | The target pages use `I9kSectionHeading` inside the column; `I9kSection` forces its own heading.                                      | A public component to deprecate, and the variant to add: about a day, plus a legacy period if a site adopted it. |
| Dark mode is a lighter neutral surface, not an accent tint.                                     | The tint already means selected and success.                                                                                          | One declaration (`--i9k-band-bg`), or a per-site override, no API change.                                        |
| The fill is `--surface-sunken-color` in light and `--surface-color` in dark, with no new token. | Existing tokens. In light the sunken step reads as a band and keeps hover fills visible; in dark it was too faint, seen in a browser. | One declaration per theme, or a per-site `--i9k-band-bg`. In dark, panels on the band keep only their border.    |
| One fill only; no `variant` or `tone` prop.                                                     | Nothing asks for a second.                                                                                                            | Adding a prop later is additive.                                                                                 |
| The consumer alternates; the component does not.                                                | Pages interleave heroes, CTAs and rails, so nth-child rules would guess wrong.                                                        | Sites write one wrapper per banded section.                                                                      |
| Default block padding `--spacing-18` (3.25rem), the full-width primary band's.                  | The two bands match when they share a page.                                                                                           | A per-site `--i9k-band-padding`, or one declaration.                                                             |
| Forced colors drops the fill instead of drawing borders.                                        | A border would span only the column, not the viewport.                                                                                | One rule.                                                                                                        |
| No consumer-site change in this work.                                                           | The issue's affected system is the package.                                                                                           | The band ships unused until a site adopts it.                                                                    |

## Left to the builder

- Wording of the registry summary, prompt and gotchas, within the facts above.
- Exact demo and story content.
- Where in `src/index.ts` and the contract test's export lists the new line sits, following the
  file's existing order.
