# @9klabs/design

Vue 3 components, design tokens and guidance for the 9k products.

**Documentation: [design.the9klabs.com](https://design.the9klabs.com)**: a page per component
with live demos and an API reference read from source, plus foundations and guides. Every page is
also Markdown at its URL plus `.md`, and
[`llms.txt`](https://design.the9klabs.com/llms.txt) indexes them for AI agents.

## Who it's for

People and AI agents who build the 9k products with Vue 3.

## Install

```bash
npm install github:the9klabs/design
```

npm 12 and pnpm need one setting first; see
[Installation](https://design.the9klabs.com/getting-started/installation).

Import the shared CSS once in your application entry point:

```ts
import '@9klabs/design/base.css';
```

Each component brings its own styles when it is imported, so a bundled app loads `base.css` and
nothing more; see [One component at a time](#one-component-at-a-time).

Then use components directly:

```vue
<script setup lang="ts">
import { I9kButton, I9kLinkCard, I9kPageHeader } from '@9klabs/design';
</script>
```

The package is framework-agnostic within Vue 3. `I9kButton` uses a normal anchor for `to` by default. Pass `link-component="RouterLink"` in Vue Router apps when you want router navigation.

## Exports

Every component and type is exported from the package root, alongside the design tokens and
primitive CSS in `@9klabs/design/base.css`. The
[components index](https://design.the9klabs.com/components) lists them all by purpose. It is
built from the docs registry, which a test keeps in step with `src/index.ts`.

### One component at a time

Each component is also built to its own module, which imports its own stylesheet (and, through
its imports, the stylesheets of the components it renders). An app that wants a page to download
only the components it renders imports them one by one and loads only the shared stylesheet:

```ts
import '@9klabs/design/base.css';
import I9kButton from '@9klabs/design/components/I9kButton';
```

| Import                             | Holds                                                                                                         |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `@9klabs/design/base.css`          | Normalize, fonts, tokens, theme, branded element defaults, legacy primitives and utilities: no component rule |
| `@9klabs/design/style.css`         | `base.css` followed by every component's stylesheet: every style the package has, for use without a bundler   |
| `@9klabs/design/components/<Name>` | The component alone, its styles included                                                                      |

`package.json` marks only `.css` files as having side effects, so a bundler drops the modules (and
the stylesheets) of components a page never imports, whether they are imported one by one or by
name from the package root.

**In a bundled app, load `base.css`, not `style.css`**, whether components are imported from the
package root or from `components/*`: either way each component module brings its own stylesheet.
`style.css` is the whole sheet, for a page that uses the package without a bundler or without its
JavaScript. Loaded beside imported components it duplicates their rules in the same layer, and
when a child's own stylesheet then lands after the `style.css` copy, the child's rule can beat its
parent's `:deep()` rule on a specificity tie.

### Cascade layers

Every stylesheet the package ships opens with the same order statement:

```css
@layer normalize, fonts, tokens, theme, base, primitives, utilities, components;
```

Component rules sit in the `components` layer, the last of the package's layers, so they win over
every shared rule whichever file the browser reads first. Any rule an app writes outside a layer
wins over all of them, so an app's overrides of a component need no extra specificity. (Font faces
and keyframes stay outside the layer: a layer changes nothing for them.)

## Component sizes and styles

Visual components use the shared `sm`, `md`, and `lg` size scale and default to `md`:

```vue
<I9kButton size="sm">Compact action</I9kButton>
<I9kInput v-model="email" label="Email" ui-size="md" />
<I9kToast size="lg" variant="success">Saved successfully</I9kToast>
<I9kAsciiEmoji name="^_^" size="sm" />
<I9kLinkCard size="md" name="Project" url="https://example.com" description="Description" />
<I9kProfileCard size="lg" name="Abdelrahman Ismail" />
<I9kTimelineCard size="md" date="2026-01-25">
  <template #title><a href="/article">Article title</a></template>
  Article summary
</I9kTimelineCard>
```

Component appearance is scoped to each Vue SFC. The global stylesheet supplies fonts, brand
tokens, themes, element defaults, accessibility utilities, and temporary compatibility styles
for the current `ismail9k.com` migration.

Use `.i9k-fading-grid` for a decorative grid that fades toward the bottom. Override
`--i9k-fading-grid-color`, `--i9k-fading-grid-size`, or `--i9k-fading-grid-fade-end` on the
container when the defaults need to match a specific surface.

Existing migrated components may still emit legacy classes during the website compatibility
window. New surface and layout components emit only `i9k-` classes; all consumers should treat
component props, slots, and `i9k-` classes as the supported contract.

`I9kInput` uses `uiSize` for its visual scale so the native HTML `size` attribute remains available
for character-based input widths.

## Surfaces, layout, and content

Surface and layout components accept an `as` prop when the rendered element needs stronger
semantics. Layout components style only their own layout and do not change their children.

```vue
<script setup lang="ts">
import {
  I9kBadge,
  I9kCluster,
  I9kGrid,
  I9kPageContainer,
  I9kPanel,
  I9kStat,
  I9kText,
} from '@9klabs/design';
</script>

<template>
  <I9kPageContainer>
    <I9kText variant="lede">A clear introduction with a deliberate reading measure.</I9kText>

    <I9kGrid :columns="3">
      <I9kPanel v-for="index in 3" :key="index" as="article">
        <I9kCluster size="sm">
          <I9kBadge variant="tag">Vue</I9kBadge>
        </I9kCluster>
        <I9kStat value="480k+" label="monthly downloads" />
      </I9kPanel>
    </I9kGrid>
  </I9kPageContainer>
</template>
```

`I9kPageContainer` renders a `div` by default to avoid creating nested page landmarks. Its content is
the shared page column (`--container-width-md`, 75rem, the measure `I9kContainer`, `I9kNavigation`
and `I9kFooter` use) with a size-driven gutter outside it; choose a semantic root with `as` when the
surrounding layout does not already provide one.

## Color and surface roles

Green identifies primary actions and selection. Orange is a brand accent for details such as
link underlines and featured panel borders. `--accent-text-color` is that orange tuned for text in
each theme (4.5:1), used for the emphasised phrase in headings. Errors use their own red palette, with
foreground and background values tuned for each theme.

| Role             | Tokens                                                                       | Usage                                                                                      |
| ---------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Canvas           | `--theme-bg-color`                                                           | Page background                                                                            |
| Surface          | `--surface-color`                                                            | Panels, cards, and fields                                                                  |
| Raised surface   | `--surface-raised-color`                                                     | Featured panels and message banners; pair with `--shadow-sm`                               |
| Interaction      | `--surface-hover-color`, `--surface-sunken-color`                            | Neutral hover and pressed states                                                           |
| Selection        | `--selected-bg-color`, `--primary-text-color`                                | Selected filters, page numbers, and radio cards                                            |
| Feedback         | `--error-color`, `--error-bg-color`, `--success-color`, `--success-bg-color` | Validation and status messages                                                             |
| Control boundary | `--control-border-color`, `--focus-color`                                    | Input/button borders and keyboard focus; `--border-color` remains a subtle surface divider |

Glass tokens remain available for overlays such as navigation. Ordinary content surfaces are
opaque so their contrast stays predictable over images and decorative backgrounds.

Primary and secondary actions share an 8px radius and the same size scale; filter buttons remain
pills. Use `I9kCluster` or `I9kButtonGroup` to space adjacent actions. For a busy native action, pass
`disabled` and `aria-busy="true"` and update its label, for example:

```vue
<I9kButton variant="primary" :disabled="saving" :aria-busy="saving">
  {{ saving ? 'Saving…' : 'Save changes' }}
</I9kButton>
```

`aria-busy` and `aria-disabled` provide styling and accessibility state, not event suppression.
Consumers must manage interaction themselves for anchors and custom link components.

## Native actions and form fields

Use the action and form components through the package entry point. Keep native attributes such as
`name`, `autocomplete`, and `required` on the control component; `I9kField` owns the visible label,
hint, error, and their accessibility associations.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import {
  I9kButton,
  I9kButtonGroup,
  I9kField,
  I9kIconButton,
  I9kInput,
  I9kRadioGroup,
  I9kSelect,
  I9kTextarea,
} from '@9klabs/design';

const email = ref('');
const details = ref('');
const service = ref('audit');
const intent = ref('audit');
const intentOptions = [
  { label: 'Product audit', value: 'audit', description: 'Review an existing product' },
  { label: 'Product build', value: 'build', description: 'Create a new experience' },
];
</script>

<template>
  <I9kIconButton icon="home" label="Home" />

  <I9kButtonGroup label="Draft actions">
    <I9kButton>Save</I9kButton>
    <I9kIconButton icon="mail" label="Email draft" />
  </I9kButtonGroup>

  <I9kField label="Email" hint="Use your work address." required>
    <I9kInput v-model="email" name="email" type="email" autocomplete="email" required />
  </I9kField>

  <I9kField label="Project details">
    <I9kTextarea v-model="details" name="details" rows="5" />
  </I9kField>

  <I9kField label="Service">
    <I9kSelect v-model="service" name="service">
      <option value="audit">Product audit</option>
      <option value="build">Product build</option>
    </I9kSelect>
  </I9kField>

  <I9kRadioGroup
    v-model="intent"
    :options="intentOptions"
    legend="Project intent"
    name="intent"
    variant="card"
  />
</template>
```

Visual controls default to `md` and support `sm`, `md`, and `lg`. `I9kInput` uses `uiSize` for
visual sizing so the native HTML `size` attribute remains available. `I9kSelect` intentionally
supports the native single-select contract; native `multiple` and `size` modes are outside that
contract.

## Typography

The shared stylesheet names the ismail9k brand fonts but does not include the font files. Import the bundled copies next to it, or load the families yourself:

```ts
import '@9klabs/design/base.css';
import '@9klabs/design/font-faces.css';
```

- **English UI and display:** IBM Plex Sans, exposed as `--font-sans`.
- **English editorial text:** IBM Plex Serif, exposed as `--font-serif`.
- **Arabic UI and body:** Thmanyah Sans, exposed as `--font-arabic-sans`.
- **Arabic display treatments:** Thmanyah Serif Display, exposed as `--font-arabic-display`.

While a Thmanyah file is still downloading, Arabic text is drawn in a size-matched stand-in: the device's own Arabic font (Noto Naskh Arabic on Android, Geeza Pro on Apple devices, Arial on Windows) scaled to set text as wide as Thmanyah, so the page does not jump when the brand font arrives. The stand-ins have no `0` glyph, so size Arabic text with `em` rather than `ch`.

Arabic text automatically uses Thmanyah Sans through `:lang(ar)`. Arabic headings use Thmanyah Serif Display. Use `.i9k-root` on an app shell to explicitly apply IBM Plex Sans, and `.i9k-arabic` / `.i9k-arabic-display` when language metadata is unavailable.

## Development

You need Node.js (CI uses version 22) and pnpm, at the version `packageManager` in `package.json` names.

```bash
pnpm install
pnpm run storybook
pnpm test
pnpm run test:watch
pnpm run format:check
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm run build-storybook
pnpm run showcase
pnpm run build:showcase
pnpm pack --dry-run
```

`pnpm test` runs Vitest once; `pnpm run test:watch` reruns affected unit tests while developing. `pnpm run check` runs tests, formatting, linting, TypeScript checks, the library build, the static Storybook build, and the docs site build in one command.

`pnpm run showcase` serves the documentation site (VitePress, in `showcase/`) with live reload;
`pnpm run build:showcase` writes it, with its Markdown twins, `llms.txt`, `llms-full.txt` and
`components.json`, to `showcase-dist/`.

Storybook provides isolated component documentation, light and dark theme previews, and accessibility checks. It is development tooling only and is excluded from the published npm tarball.

## Docs

- [Documentation site](https://design.the9klabs.com): components, foundations and guides for people who use the package
- [Architecture](docs/architecture.md): how it is built
- [Glossary](docs/glossary.md): the words this project uses
- [Decisions](docs/decisions.md): what was decided, and why
- [Migration ledger](docs/migrations/ismail9k-com-component-library.md): which old classes and props can be removed, and when
