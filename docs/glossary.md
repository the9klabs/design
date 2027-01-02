# Glossary

What each word means in this project. An entry defines a word; rules and limits live in the code or the docs it points to.

## Styling

| Term             | Meaning here                                                                                                                    | Where it lives                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Token            | A CSS custom property holding a brand value, such as a color or a spacing step. It paints nothing by itself.                    | `src/styles/tokens.css`                                                                      |
| Theme            | Light or dark, chosen by a class on `<html>`.                                                                                   | `src/styles/theme.css`                                                                       |
| Primitives       | The old global classes, such as `.surface` and `.badge`. They are kept for compatibility and are not the way to style new work. | `src/styles/primitives.css`                                                                  |
| Legacy class     | A class without the `i9k-` prefix that a component still emits during the migration.                                            | `src/components/I9kButton.vue`                                                               |
| Size             | The shared `sm`, `md`, `lg` scale. `I9kInput` calls it `uiSize`, because `size` is a native HTML attribute.                     | `I9kComponentSize` in `src/types/components.ts`                                              |
| Tone             | The meaning of a color, such as `success` or `danger`.                                                                          | `I9kTone` in `src/types/components.ts`                                                       |
| Migration ledger | The record of which old classes and props have a replacement, and when each may be removed.                                     | [migrations/ismail9k-com-component-library.md](migrations/ismail9k-com-component-library.md) |

## Components

| Term       | Meaning here                                                                                                             | Where it lives                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| Container  | The page column: width and centering only. A page container is the page-level wrapper, which also sets a minimum height. | `src/components/I9kContainer.vue`, `src/components/I9kPageContainer.vue` |
| Band       | A full-width fill behind one section of a page, with the content still in the column.                                    | `src/components/I9kBand.vue`, `I9kSection`'s `fullWidth`                 |
| Pixel box  | The box around what a lesson gives the learner: a prompt, code, a link, a note, a quiz or a file.                        | `src/components/I9kPixelPanel.vue`                                       |
| Field      | The label, hint and error around a form control, not the control itself.                                                 | `src/components/I9kField.vue`                                            |
| Toast      | One status message. It can stand alone in a page.                                                                        | `src/components/I9kToast.vue`                                            |
| Toaster    | The place where raised notifications stack up and are announced.                                                         | `src/components/I9kToaster.vue`, `src/composables/i9kToaster.ts`         |
| Nino       | The 9k mascot (نينو).                                                                                                    | `src/components/I9kNino.vue`                                             |
| Expression | Nino's lasting face, set with a prop.                                                                                    | `I9K_NINO_EXPRESSIONS` in `src/types/components.ts`                      |
| Action     | A movement Nino makes once, started with `play()`.                                                                       | `NINO_ACTION_DURATIONS` in `src/data/nino.ts`                            |
| Sky        | The band of stars and planets Nino floats in.                                                                            | `src/components/I9kNinoSky.vue`                                          |
| Sky theme  | What the sky shows: `night`, a season or `ramadan`. It is separate from the light or dark theme.                         | `I9kNinoSkyTheme` in `src/types/components.ts`                           |
| Maze seed  | The value a maze is built from. The same seed always gives the same maze.                                                | `src/utils/ninoMaze.ts`                                                  |

## Documentation

| Term           | Meaning here                                                                       | Where it lives                                |
| -------------- | ---------------------------------------------------------------------------------- | --------------------------------------------- |
| Showcase       | The public documentation site. Storybook is the separate workshop for development. | `showcase/`                                   |
| Registry entry | The hand-written part of a component's page.                                       | `showcase/registry/`                          |
| Gotcha         | A behavior that a props table cannot show.                                         | `gotchas` in `showcase/registry/types.ts`     |
| Agent prompt   | Text on a component's page that an AI agent can follow without other context.      | `agentPrompt` in `showcase/registry/types.ts` |
| Twin           | The Markdown copy of a page, at the page's URL plus `.md`.                         | `showcase/site/twins.ts`                      |
