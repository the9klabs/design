# Decisions

What was decided about this project, and why. Newest first. A replaced decision stays here and points to the one that replaced it.

## 2027-01-02: What a lesson gives the learner sits in a pixel box, the one panel in the pixel look

- **Why:** 9k.school drew these boxes itself, and the owner wants them to change with the design language. Pixel accents were never for panels before; every other panel stays `I9kPanel`. The line, a step of the corners and a pixel of the icons are all 2px, and the buttons inside are plain `I9kButton`s.
- **Source:** The owner, for 9k.school's lesson page
- **Replaced by:** Nothing

## 2026-12-31: The bandana avatar's bandana is pixel art the component draws, and its ring is forest green pixels unless a page asks for a smooth one

- **Why:** The owner wants the pixel ring 9k.school already uses, in the brand's green. The photo itself stays a real photo. `bandanaSrc` stays as an option, so a site that passes its own image keeps it.
- **Source:** The owner, in chat
- **Replaced by:** Nothing

## 2026-12-29: The content of a full-width band stays on the shared page column

- **Why:** So the navbar, sections and footer keep one edge.
- **Source:** [Issue #57](https://github.com/the9klabs/design/issues/57), Constraints
- **Replaced by:** Nothing

## 2026-12-29: The side nav's icons are pixel art

- **Why:** The owner's icons are pixel art. Pixel icons were kept to lesson content before.
- **Source:** The owner, for 9k.school's side menus
- **Replaced by:** Nothing

## 2026-12-29: A group in the side nav opens in place and is not a link

- **Why:** As a link, it loaded its first page and closed the phone drawer before the reader could choose a subpage. The owner wants several groups open at once.
- **Source:** The owner, for 9k.school's admin menu
- **Replaced by:** Nothing

## 2026-12-29: The sky's themes share one land component, and stay a night sky

- **Why:** A component per theme copies about 200 lines each time, and one scene with other colours makes the themes look alike.
- **Source:** [Nino sky themes design](superpowers/specs/2026-12-29-nino-sky-themes-design.md), approved in chat
- **Replaced by:** Nothing

## 2026-12-26: The pines in the sky's winter theme are drawn in text characters

- **Why:** Not recorded
- **Source:** [AGENTS.md](../AGENTS.md), the `I9kNinoSky` notes ("the owner's pick")
- **Replaced by:** Nothing

## 2026-11-19: Nino's sky is rendered on the server as SVG, and the canvas takes over once it has drawn

- **Why:** Not recorded
- **Source:** [Nino sky first paint design](superpowers/specs/2026-11-19-nino-sky-first-paint-design.md), Approaches
- **Replaced by:** Nothing

## 2026-10-26: The documentation site uses VitePress, styled to look like the 9k design language

- **Why:** Not recorded
- **Source:** [Documentation site design](superpowers/specs/2026-10-26-docs-site-design.md), Decisions
- **Replaced by:** Nothing

## 2026-10-26: The documentation is a site people can browse and search, with a page per component

- **Why:** The earlier site was one very long page without search, so finding one component meant scrolling.
- **Source:** [Documentation site design](superpowers/specs/2026-10-26-docs-site-design.md), Intent
- **Replaced by:** Nothing

## 2026-09-28: Nino moves smoothly, with Blobatar's motion as the reference

- **Why:** His movements were abrupt, and he looked stiff next to a generated avatar that moves smoothly.
- **Source:** [Issue #23](https://github.com/the9klabs/design/issues/23), "Decided by the owner"
- **Replaced by:** Nothing

## 2026-08-27: This repository hosts one public page that documents every exported component, for people and agents alike

- **Why:** The earlier reference page lived outside this repository and showed only some of the components. One page for both audiences leaves no separate agent version to drift.
- **Source:** [Agent-friendly component showcase design](superpowers/specs/2026-08-27-agent-showcase-design.md), approved in chat
- **Replaced by:** 2026-10-26, The documentation is a site people can browse and search, with a page per component

## 2026-08-25: The website's design system page migrates first, as a trial for the new components

- **Why:** Not recorded
- **Source:** [Surfaces, layout and canary migration design](superpowers/specs/2026-08-25-surfaces-layout-canary-design.md), approved in chat
- **Replaced by:** Nothing

## 2026-08-23: The live website migrates before any class or prop it depends on is removed

- **Why:** Removing them without a coordinated migration would visibly break the website.
- **Source:** [Complete component library design](superpowers/specs/2026-08-23-component-library-design.md), approved in chat
- **Replaced by:** Nothing

## 2026-08-23: Breaking changes are allowed before 1.0.0, with a compatibility window and a migration path

- **Why:** Not recorded
- **Source:** [Complete component library design](superpowers/specs/2026-08-23-component-library-design.md), approved in chat
- **Replaced by:** Nothing

## 2026-08-23: Component appearance lives in scoped styles, and global CSS is limited to foundations

- **Why:** Not recorded
- **Source:** [Complete component library design](superpowers/specs/2026-08-23-component-library-design.md), approved in chat
- **Replaced by:** Nothing

## 2026-08-23: Light and dark, English and Arabic, both text directions, reduced motion and server rendering are first-class requirements

- **Why:** Not recorded
- **Source:** [Complete component library design](superpowers/specs/2026-08-23-component-library-design.md), approved in chat
- **Replaced by:** Nothing

## 2026-08-23: Every visual component has `sm`, `md` and `lg` sizes

- **Why:** Not recorded
- **Source:** [Complete component library design](superpowers/specs/2026-08-23-component-library-design.md), approved in chat
- **Replaced by:** Nothing

## 2026-08-23: The library is a product-ready core tied to the Ismail9k visual language, not an enterprise suite or a theme builder

- **Why:** Not recorded
- **Source:** [Complete component library design](superpowers/specs/2026-08-23-component-library-design.md), approved in chat
- **Replaced by:** Nothing
