# Architecture

A Vue 3 component library, shipped as one package, with a static documentation site generated from the same source. Reasons are in [decisions](decisions.md).

This page is a map. The working rules for each part are in [AGENTS.md](../AGENTS.md), and the guides for people who use the package are at [design.the9klabs.com](https://design.the9klabs.com).

## Overview

`src/` holds the components, styles, types and icons. Three things are built from it: the library in `dist/`, the Storybook workshop in `storybook-static/`, and the documentation site in `showcase-dist/`. Only the library reaches the apps that use the package. It runs inside those apps, in the browser and during server rendering, and it has no backend of its own.

## Main parts

| Part               | What it does                                                                                          | Where it lives                         |
| ------------------ | ----------------------------------------------------------------------------------------------------- | -------------------------------------- |
| Components         | One Vue file per component, with its own scoped styles                                                | `src/components/`                      |
| Public API         | Every component and type an app can import                                                            | `src/index.ts`                         |
| Global styles      | Tokens, themes, element defaults and utilities, in ordered cascade layers                             | `src/styles/`                          |
| Shared types       | The size and tone scales, and the types used by several components                                    | `src/types/`                           |
| Shared behavior    | Field context, the toaster store, the scroll lock, sound, and the physics of Nino's sky               | `src/composables/`                     |
| Pure logic         | The maze rules, the winter scenery, the sound synth, router and assistant links, and the reveal image | `src/utils/`                           |
| Data               | Icon paths, country calling codes, Nino's faces and maze data                                         | `src/icons/`, `src/data/`              |
| Documentation site | A VitePress site with a page per component, guides, and a Markdown copy of every page                 | `showcase/`                            |
| Component registry | The hand-written part of each component's page: summary, demos, gotchas and agent prompt              | `showcase/registry/`                   |
| Workshop           | Storybook stories, for development only                                                               | `stories/`, `.storybook/`              |
| Library build      | The build's own Vite and PostCSS plugins, and the scripts that finish and check `dist/`               | `vite.config.ts`, `build/`, `scripts/` |
| Tests              | Component tests, checks on the built CSS, and checks that the docs match the exports                  | `tests/`                               |

More detail:

- Styles, cascade layers, tokens and theming: the Architecture section of [AGENTS.md](../AGENTS.md#architecture).
- How the site is put together: [Documentation site](../AGENTS.md#documentation-site-the-showcase) in AGENTS.md.
- Adding a component: [Building a component](../showcase/pages/guides/building-a-component.md).
- Replacing the old global classes: the [migration ledger](migrations/ismail9k-com-component-library.md).

## How data moves

**From source to an app.** `pnpm run build` does four things:

1. Vite builds `src/index.ts` and `src/styles/index.css` in library mode, with `vue` left external (`vite.config.ts`). It writes one module and one stylesheet per component, plus the shared `dist/base.css`. The development warnings stay in, for each app's own bundler to keep or drop (`build/keep-dev-check.ts`).
2. `scripts/build-style-bundle.mjs` joins the shared stylesheet and every component's into `dist/index.css`, the `@9klabs/design/style.css` import.
3. `vue-tsc` writes the type declarations.
4. `scripts/check-dist.mjs` fails the build when `dist/` is missing a part.

The `exports` field in `package.json` maps the package's import paths to those files. The bundled font files are a separate, optional import, `@9klabs/design/font-faces.css`.

**From source to a documentation page.**

1. `showcase/site/catalog.ts` loads the entries in `showcase/registry/`.
2. `showcase/extract/` reads each component's props, emits and slots from its `.vue` file, and `showcase/registry/merge.ts` joins the two.
3. `showcase/pages/components/[slug].paths.ts` turns each result into a page.
4. When VitePress finishes, the `buildEnd` hook in `showcase/.vitepress/config.ts` writes the Markdown copies, `llms.txt`, `llms-full.txt`, `components.json` and `sitemap.xml` into `showcase-dist/`.

**State.** The package stores nothing and sends no requests of its own. Values belong to the app and move through props and events. The one shared store is the toaster's, which is created per app in `src/composables/i9kToaster.ts`.

## Outside services

| Service          | Used for                                                       | Configured in                                                                                    |
| ---------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Cloudflare Pages | Builds and hosts the documentation site from this repository   | `wrangler.jsonc`, plus the build command, `PNPM_VERSION` and `NODE_VERSION` in the Pages project |
| GitHub Actions   | Runs `pnpm run check` on pull requests and on pushes to `main` | `.github/workflows/ci.yml`                                                                       |
