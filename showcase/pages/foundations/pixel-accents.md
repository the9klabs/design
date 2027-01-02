---
title: Pixel accents
description: A small, game-like mark of progress or achievement, drawn in square pixels, that sits on top of the calm design language and never replaces it.
---

# Pixel accents

<p class="docs-lede">The design language is calm: soft panels, rounded corners, a sans-serif face. A pixel accent is the one game-like touch on top of it, a mark that says "you moved forward". It is drawn in square pixel blocks with notched corners and a flat fill, and numbers beside it are set in a monospace face.</p>

<DocsPageActions />

## Where it belongs

Use a pixel accent only for:

- **progress and levels**: how far through a course, which level of four;
- **achievements**: what was earned, what is still locked;
- **numbers and identifiers**: scores, counts, amounts, dates, references, codes;
- **what a lesson holds**: a prompt, a file, a quiz, the lock on it, and the check on a finished one;
- **the box around it**: `I9kPixelPanel`, for a lesson's prompt, code, link, note, quiz or file;
- **the rows of a side menu**: the icon beside each page's name in `I9kSideNav`;
- **an identity mark** when a person has no photo;
- **the author's photo** in `I9kBandanaAvatar`: its ring and its bandana, never the photo itself.

Never use it for other panels, cards, buttons, inputs, other navigation, headings or body text. Those
stay in the calm language, so an accent keeps meaning something. The button inside an `I9kPixelPanel`
is a plain `I9kButton`.

Outside a pixel accent, the one use of the monospace face for words is the `eyebrow` of
`I9kSectionHeading`. It takes the face only, no pixel shapes, and the component switches to the
Arabic font itself.

## The pieces

| Piece                 | What it is                                                            |
| --------------------- | --------------------------------------------------------------------- |
| `--pixel-size`        | The one pixel unit (4px): the notch depth and the gap between blocks. |
| `--pixel-track-color` | An empty block, per theme.                                            |
| `--font-mono`         | The monospace stack for numbers, identifiers and section eyebrows.    |
| `.i9k-pixel-corners`  | Notched pixel corners on any element, from `--pixel-size`.            |
| `.i9k-numeric`        | `--font-mono` with tabular figures, so digits line up in a column.    |

```vue demo
<I9kCluster>
  <span class="i9k-pixel-corners" style="display:inline-block;inline-size:4rem;block-size:1.25rem;background:var(--accent-color)"></span>
  <span class="i9k-numeric">5 / 10</span>
  <span class="i9k-numeric">26.11.13-01</span>
</I9kCluster>
```

## Components

`I9kPixelMeter` draws progress and levels in pixel blocks, `I9kPixelAvatar` is an identity mark
drawn from a seed, `I9kPixelIcon` marks what a lesson holds and
the rows of a side menu, `I9kPixelPanel` is the box around what a lesson gives, and `I9kBandanaAvatar` puts a pixel ring and bandana on the author's photo.

```vue demo
<div style="display: grid; gap: var(--spacing-6)">
  <I9kPixelMeter :value="2" label="Tech level" value-text="Vibe Coder" blink><span>Vibe Coder</span><template #end>2 / 4</template></I9kPixelMeter>
  <I9kPixelMeter :value="21" :max="100" :segments="false" tone="primary" label="Course progress"><template #end>21%</template></I9kPixelMeter>
  <I9kCluster><I9kPixelAvatar seed="user_1" /><I9kPixelAvatar seed="user_2" /><I9kPixelAvatar seed="user_3" /></I9kCluster>
  <I9kCluster><I9kPixelIcon name="prompt" /><I9kPixelIcon name="file" /><I9kPixelIcon name="quiz" /><I9kPixelIcon name="lock" tone="neutral" /><I9kPixelIcon name="check" tone="primary" /></I9kCluster>
  <I9kPixelPanel><template #bar><I9kPixelIcon name="file" /><strong>checklist.pdf</strong></template><template #action><I9kButton size="sm">Download</I9kButton></template></I9kPixelPanel>
</div>
```

## Arabic and right to left

The monospace stack has no Arabic letters, and a browser falls back to whatever Arabic face it
finds. Put `.i9k-numeric` on the number or identifier only, never on a sentence, and wrap a number
inside an Arabic sentence in `<bdi>` so it keeps its order. Pixel fills run from the inline start,
so a bar fills from the right in Arabic.

## Motion

A pixel accent may blink once a second, like a cursor, to mark where a person stands. It stops
under `prefers-reduced-motion: reduce`.
