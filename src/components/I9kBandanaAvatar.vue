<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';

import { BANDANA_PIXELS } from '../data/bandana';
import type { I9kComponentSize } from '../types/components';
import { pixelInkPaths } from '../utils/pixelArt';
import I9kRevealImage from './I9kRevealImage.vue';

// The displayed diameter of each size, in CSS pixels: the lazy photo's width and height
// attributes, which give its placeholder a square box before the photo arrives.
const SIZE_PX: Record<I9kComponentSize, number> = { sm: 128, md: 176, lg: 224 };

const props = withDefaults(
  defineProps<{
    /** The photo. A square image; it is cropped to a circle. */
    src: string;
    /** The photo's alternative text. Pass '' when the person is named beside it. */
    alt: string;
    /**
     * An image to use in place of the pixel-art bandana the component draws over the eyes:
     * a wide one with a transparent background.
     */
    bandanaSrc?: string;
    size?: I9kComponentSize;
    /** Draws the ring and the photo's edge in square pixel steps; false for a smooth circle. */
    pixel?: boolean;
    /**
     * 'lazy' for an avatar below the fold: the photo then loads as it comes near the view,
     * through I9kRevealImage, and the bandana draws once it has arrived.
     */
    loading?: 'eager' | 'lazy';
  }>(),
  { bandanaSrc: undefined, size: 'md', pixel: true, loading: 'eager' },
);

const clip = useTemplateRef<HTMLElement>('clip');
const bandana = useTemplateRef<HTMLImageElement>('bandana');
const isPlaying = ref(false);
const bandanaInks = pixelInkPaths(BANDANA_PIXELS);

let photoLoaded = false;
let bandanaLoaded = false;
let hasPlayed = false;
let firstFrame = 0;
let secondFrame = 0;

function cancelReplay() {
  if (firstFrame) cancelAnimationFrame(firstFrame);
  if (secondFrame) cancelAnimationFrame(secondFrame);
  firstFrame = 0;
  secondFrame = 0;
}

// Taking the class off and putting it back two frames later is what makes
// the browser start the CSS animation again from its first keyframe.
function restart() {
  cancelReplay();
  isPlaying.value = false;

  firstFrame = requestAnimationFrame(() => {
    secondFrame = requestAnimationFrame(() => {
      isPlaying.value = true;
      firstFrame = 0;
      secondFrame = 0;
    });
  });
}

// The first draw waits for the photo and, when the bandana is an image, for that
// too: one that draws before its own file has arrived draws nothing.
function playOnce() {
  if (hasPlayed || !photoLoaded || (props.bandanaSrc && !bandanaLoaded)) return;
  hasPlayed = true;
  restart();
}

function onPhotoLoad() {
  photoLoaded = true;
  playOnce();
}

function onBandanaLoad() {
  bandanaLoaded = true;
  playOnce();
}

const hasLoaded = (image: HTMLImageElement | null) =>
  Boolean(image && image.complete && image.naturalWidth > 0);

// The photo is this component's own <img> when eager, and I9kRevealImage's when
// lazy; either way it is the clip's image that is not the bandana.
const photoImage = () => clip.value?.querySelector<HTMLImageElement>('img:not([data-bandana])');

// On a server-rendered page an image can finish before Vue hydrates, and its
// load event is then never heard.
onMounted(() => {
  if (hasLoaded(photoImage() ?? null)) photoLoaded = true;
  if (hasLoaded(bandana.value)) bandanaLoaded = true;
  playOnce();
});

onBeforeUnmount(cancelReplay);
</script>

<template>
  <span
    :class="[
      'i9k-bandana-avatar',
      `i9k-bandana-avatar--${size}`,
      { 'i9k-bandana-avatar--pixel': pixel },
    ]"
    @pointerenter="restart"
  >
    <span ref="clip" class="i9k-bandana-avatar__clip">
      <I9kRevealImage
        v-if="loading === 'lazy'"
        class="i9k-bandana-avatar__photo"
        :src="src"
        :alt="alt"
        :width="SIZE_PX[size]"
        :height="SIZE_PX[size]"
        @load="onPhotoLoad"
      />
      <img
        v-else
        class="i9k-bandana-avatar__photo"
        :src="src"
        :alt="alt"
        :loading="loading"
        decoding="async"
        @load="onPhotoLoad"
      />
      <img
        v-if="bandanaSrc"
        ref="bandana"
        :class="[
          'i9k-bandana-avatar__bandana',
          { 'i9k-bandana-avatar__bandana--playing': isPlaying },
        ]"
        :src="bandanaSrc"
        alt=""
        aria-hidden="true"
        draggable="false"
        data-bandana
        :loading="loading"
        decoding="async"
        @load="onBandanaLoad"
      />
      <svg
        v-else
        :class="[
          'i9k-bandana-avatar__bandana',
          'i9k-bandana-avatar__bandana--pixel',
          { 'i9k-bandana-avatar__bandana--playing': isPlaying },
        ]"
        :viewBox="`0 0 ${BANDANA_PIXELS[0]!.length} ${BANDANA_PIXELS.length}`"
        shape-rendering="crispEdges"
        aria-hidden="true"
        focusable="false"
        data-bandana
      >
        <path v-for="[ink, d] in bandanaInks" :key="ink" :data-ink="ink" :d="d" />
      </svg>
    </span>
  </span>
</template>

<style scoped>
/* A round photo of a person with a bandana that draws itself across the
   eyes, once when the photo loads and again whenever a pointer enters. The
   bandana's place is in percentages of the photo, so it follows the size;
   the defaults fit the photo this was drawn for, and another photo moves it
   through the --i9k-bandana-avatar-bandana-* properties. */
.i9k-bandana-avatar {
  --i9k-bandana-avatar-size: 11rem;
  --i9k-bandana-avatar-bandana-top: 25%;
  --i9k-bandana-avatar-bandana-left: 32.5%;
  --i9k-bandana-avatar-bandana-width: 30%;
  --i9k-bandana-avatar-bandana-tilt: -3deg;
  --i9k-bandana-avatar-bandana-color: var(--accent-color);

  position: relative;
  display: inline-block;
  flex: none;
  width: var(--i9k-bandana-avatar-size);
  height: var(--i9k-bandana-avatar-size);
  border-radius: var(--radius-circle);
  box-shadow:
    0 0 0 6px var(--glass-bg),
    0 8px 30px rgb(0 0 0 / 0.15);
  vertical-align: middle;
}

.i9k-bandana-avatar--sm {
  --i9k-bandana-avatar-size: 8rem;
}

.i9k-bandana-avatar--lg {
  --i9k-bandana-avatar-size: 14rem;
}

.i9k-bandana-avatar__clip {
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: var(--radius-circle);
}

.i9k-bandana-avatar__photo {
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  border: 3px solid var(--primary-color);
  border-radius: var(--radius-circle);
  object-fit: cover;
}

/* The pixel circle: both outlines sit on one 100-cell grid, the photo's two cells inside
   the ring's, so the ring is two cells thick at every size. */
.i9k-bandana-avatar--pixel {
  box-shadow: none;
  filter: drop-shadow(0 8px 15px rgb(0 0 0 / 0.15));
}

.i9k-bandana-avatar--pixel .i9k-bandana-avatar__clip {
  border-radius: 0;
  background: var(--primary-color);
  /* prettier-ignore */
  clip-path: polygon(
    57% 0, 57% 1%, 62% 1%, 62% 2%, 66% 2%, 66% 3%, 68% 3%, 68% 4%,
    71% 4%, 71% 5%, 73% 5%, 73% 6%, 75% 6%, 75% 7%, 76% 7%, 76% 8%,
    78% 8%, 78% 9%, 79% 9%, 79% 10%, 81% 10%, 81% 11%, 82% 11%, 82% 12%,
    83% 12%, 83% 13%, 84% 13%, 84% 14%, 85% 14%, 85% 15%, 86% 15%, 86% 16%,
    87% 16%, 87% 17%, 88% 17%, 88% 18%, 89% 18%, 89% 19%, 90% 19%, 90% 21%,
    91% 21%, 91% 22%, 92% 22%, 92% 24%, 93% 24%, 93% 25%, 94% 25%, 94% 27%,
    95% 27%, 95% 29%, 96% 29%, 96% 32%, 97% 32%, 97% 34%, 98% 34%, 98% 38%,
    99% 38%, 99% 43%, 100% 43%, 100% 57%, 99% 57%, 99% 62%, 98% 62%, 98% 66%,
    97% 66%, 97% 68%, 96% 68%, 96% 71%, 95% 71%, 95% 73%, 94% 73%, 94% 75%,
    93% 75%, 93% 76%, 92% 76%, 92% 78%, 91% 78%, 91% 79%, 90% 79%, 90% 81%,
    89% 81%, 89% 82%, 88% 82%, 88% 83%, 87% 83%, 87% 84%, 86% 84%, 86% 85%,
    85% 85%, 85% 86%, 84% 86%, 84% 87%, 83% 87%, 83% 88%, 82% 88%, 82% 89%,
    81% 89%, 81% 90%, 79% 90%, 79% 91%, 78% 91%, 78% 92%, 76% 92%, 76% 93%,
    75% 93%, 75% 94%, 73% 94%, 73% 95%, 71% 95%, 71% 96%, 68% 96%, 68% 97%,
    66% 97%, 66% 98%, 62% 98%, 62% 99%, 57% 99%, 57% 100%, 43% 100%, 43% 99%,
    38% 99%, 38% 98%, 34% 98%, 34% 97%, 32% 97%, 32% 96%, 29% 96%, 29% 95%,
    27% 95%, 27% 94%, 25% 94%, 25% 93%, 24% 93%, 24% 92%, 22% 92%, 22% 91%,
    21% 91%, 21% 90%, 19% 90%, 19% 89%, 18% 89%, 18% 88%, 17% 88%, 17% 87%,
    16% 87%, 16% 86%, 15% 86%, 15% 85%, 14% 85%, 14% 84%, 13% 84%, 13% 83%,
    12% 83%, 12% 82%, 11% 82%, 11% 81%, 10% 81%, 10% 79%, 9% 79%, 9% 78%,
    8% 78%, 8% 76%, 7% 76%, 7% 75%, 6% 75%, 6% 73%, 5% 73%, 5% 71%,
    4% 71%, 4% 68%, 3% 68%, 3% 66%, 2% 66%, 2% 62%, 1% 62%, 1% 57%,
    0 57%, 0 43%, 1% 43%, 1% 38%, 2% 38%, 2% 34%, 3% 34%, 3% 32%,
    4% 32%, 4% 29%, 5% 29%, 5% 27%, 6% 27%, 6% 25%, 7% 25%, 7% 24%,
    8% 24%, 8% 22%, 9% 22%, 9% 21%, 10% 21%, 10% 19%, 11% 19%, 11% 18%,
    12% 18%, 12% 17%, 13% 17%, 13% 16%, 14% 16%, 14% 15%, 15% 15%, 15% 14%,
    16% 14%, 16% 13%, 17% 13%, 17% 12%, 18% 12%, 18% 11%, 19% 11%, 19% 10%,
    21% 10%, 21% 9%, 22% 9%, 22% 8%, 24% 8%, 24% 7%, 25% 7%, 25% 6%,
    27% 6%, 27% 5%, 29% 5%, 29% 4%, 32% 4%, 32% 3%, 34% 3%, 34% 2%,
    38% 2%, 38% 1%, 43% 1%, 43% 0
  );
}

.i9k-bandana-avatar--pixel .i9k-bandana-avatar__photo {
  border: 0;
  border-radius: 0;
  /* prettier-ignore */
  clip-path: polygon(
    57% 2%, 57% 3%, 62% 3%, 62% 4%, 65% 4%, 65% 5%, 68% 5%, 68% 6%,
    70% 6%, 70% 7%, 72% 7%, 72% 8%, 74% 8%, 74% 9%, 76% 9%, 76% 10%,
    77% 10%, 77% 11%, 79% 11%, 79% 12%, 80% 12%, 80% 13%, 81% 13%, 81% 14%,
    82% 14%, 82% 15%, 83% 15%, 83% 16%, 84% 16%, 84% 17%, 85% 17%, 85% 18%,
    86% 18%, 86% 19%, 87% 19%, 87% 20%, 88% 20%, 88% 21%, 89% 21%, 89% 23%,
    90% 23%, 90% 24%, 91% 24%, 91% 26%, 92% 26%, 92% 28%, 93% 28%, 93% 30%,
    94% 30%, 94% 32%, 95% 32%, 95% 35%, 96% 35%, 96% 38%, 97% 38%, 97% 43%,
    98% 43%, 98% 57%, 97% 57%, 97% 62%, 96% 62%, 96% 65%, 95% 65%, 95% 68%,
    94% 68%, 94% 70%, 93% 70%, 93% 72%, 92% 72%, 92% 74%, 91% 74%, 91% 76%,
    90% 76%, 90% 77%, 89% 77%, 89% 79%, 88% 79%, 88% 80%, 87% 80%, 87% 81%,
    86% 81%, 86% 82%, 85% 82%, 85% 83%, 84% 83%, 84% 84%, 83% 84%, 83% 85%,
    82% 85%, 82% 86%, 81% 86%, 81% 87%, 80% 87%, 80% 88%, 79% 88%, 79% 89%,
    77% 89%, 77% 90%, 76% 90%, 76% 91%, 74% 91%, 74% 92%, 72% 92%, 72% 93%,
    70% 93%, 70% 94%, 68% 94%, 68% 95%, 65% 95%, 65% 96%, 62% 96%, 62% 97%,
    57% 97%, 57% 98%, 43% 98%, 43% 97%, 38% 97%, 38% 96%, 35% 96%, 35% 95%,
    32% 95%, 32% 94%, 30% 94%, 30% 93%, 28% 93%, 28% 92%, 26% 92%, 26% 91%,
    24% 91%, 24% 90%, 23% 90%, 23% 89%, 21% 89%, 21% 88%, 20% 88%, 20% 87%,
    19% 87%, 19% 86%, 18% 86%, 18% 85%, 17% 85%, 17% 84%, 16% 84%, 16% 83%,
    15% 83%, 15% 82%, 14% 82%, 14% 81%, 13% 81%, 13% 80%, 12% 80%, 12% 79%,
    11% 79%, 11% 77%, 10% 77%, 10% 76%, 9% 76%, 9% 74%, 8% 74%, 8% 72%,
    7% 72%, 7% 70%, 6% 70%, 6% 68%, 5% 68%, 5% 65%, 4% 65%, 4% 62%,
    3% 62%, 3% 57%, 2% 57%, 2% 43%, 3% 43%, 3% 38%, 4% 38%, 4% 35%,
    5% 35%, 5% 32%, 6% 32%, 6% 30%, 7% 30%, 7% 28%, 8% 28%, 8% 26%,
    9% 26%, 9% 24%, 10% 24%, 10% 23%, 11% 23%, 11% 21%, 12% 21%, 12% 20%,
    13% 20%, 13% 19%, 14% 19%, 14% 18%, 15% 18%, 15% 17%, 16% 17%, 16% 16%,
    17% 16%, 17% 15%, 18% 15%, 18% 14%, 19% 14%, 19% 13%, 20% 13%, 20% 12%,
    21% 12%, 21% 11%, 23% 11%, 23% 10%, 24% 10%, 24% 9%, 26% 9%, 26% 8%,
    28% 8%, 28% 7%, 30% 7%, 30% 6%, 32% 6%, 32% 5%, 35% 5%, 35% 4%,
    38% 4%, 38% 3%, 43% 3%, 43% 2%
  );
}

/* `left`, not an inline-start offset: the photo does not mirror in a
   right-to-left page, so neither may the bandana. */
.i9k-bandana-avatar__bandana {
  position: absolute;
  top: var(--i9k-bandana-avatar-bandana-top);
  left: var(--i9k-bandana-avatar-bandana-left);
  width: var(--i9k-bandana-avatar-bandana-width);
  height: auto;
  opacity: 0;
  clip-path: polygon(0 0, 0 0, 0 16%, 0 34%, 0 52%, 0 69%, 0 86%, 0 100%, 0 100%);
  pointer-events: none;
  transform: rotate(var(--i9k-bandana-avatar-bandana-tilt));
  transform-origin: center;
  user-select: none;
}

.i9k-bandana-avatar__bandana--playing {
  animation: i9k-bandana-avatar-draw 2.35s ease-out both;
}

/* The bandana the component draws. It takes no tilt: turned pixels are no
   longer square to the ring's. */
.i9k-bandana-avatar__bandana--pixel {
  fill: var(--i9k-bandana-avatar-bandana-color);
  transform: none;
}

.i9k-bandana-avatar__bandana--pixel [data-ink='l'] {
  fill: color-mix(in srgb, var(--i9k-bandana-avatar-bandana-color), white 30%);
}

.i9k-bandana-avatar__bandana--pixel [data-ink='d'] {
  fill: color-mix(in srgb, var(--i9k-bandana-avatar-bandana-color), black 30%);
}

.i9k-bandana-avatar__bandana--pixel [data-ink='k'] {
  fill: color-mix(in srgb, var(--i9k-bandana-avatar-bandana-color), black 50%);
}

.i9k-bandana-avatar__bandana--pixel.i9k-bandana-avatar__bandana--playing {
  animation-name: i9k-bandana-avatar-draw-pixels;
}

/* The clip grows from the left edge to a torn right edge, holds, then the
   whole bandana fades. */
@keyframes i9k-bandana-avatar-draw {
  0% {
    opacity: 1;
    clip-path: polygon(0 0, 0 0, 0 16%, 0 34%, 0 52%, 0 69%, 0 86%, 0 100%, 0 100%);
  }

  30% {
    opacity: 1;
    clip-path: polygon(
      0 0,
      100% 0,
      96% 16%,
      100% 34%,
      97% 52%,
      100% 69%,
      96% 86%,
      100% 100%,
      0 100%
    );
  }

  90% {
    opacity: 1;
    clip-path: polygon(
      0 0,
      100% 0,
      96% 16%,
      100% 34%,
      97% 52%,
      100% 69%,
      96% 86%,
      100% 100%,
      0 100%
    );
  }

  100% {
    opacity: 0;
    clip-path: polygon(
      0 0,
      100% 0,
      96% 16%,
      100% 34%,
      97% 52%,
      100% 69%,
      96% 86%,
      100% 100%,
      0 100%
    );
  }
}

/* The same beats in pixels: a stepped edge crosses the 22 columns one whole
   column at a time (25 steps, as its rows are up to three columns apart), and
   the fade goes in four. */
@keyframes i9k-bandana-avatar-draw-pixels {
  0% {
    opacity: 1;
    /* prettier-ignore */
    clip-path: polygon(
      -14% 0, -4.545% 0, -4.545% 14.286%, -13.636% 14.286%, -13.636% 28.571%,
      0% 28.571%, 0% 42.857%, -9.091% 42.857%, -9.091% 57.143%,
      0% 57.143%, 0% 71.429%, -13.636% 71.429%, -13.636% 85.714%,
      -4.545% 85.714%, -4.545% 100%, -14% 100%
    );
    animation-timing-function: steps(25);
  }

  30%,
  90% {
    opacity: 1;
    /* prettier-ignore */
    clip-path: polygon(
      -14% 0, 109.091% 0, 109.091% 14.286%, 100% 14.286%, 100% 28.571%,
      113.636% 28.571%, 113.636% 42.857%, 104.545% 42.857%, 104.545% 57.143%,
      113.636% 57.143%, 113.636% 71.429%, 100% 71.429%, 100% 85.714%,
      109.091% 85.714%, 109.091% 100%, -14% 100%
    );
    animation-timing-function: steps(4);
  }

  100% {
    opacity: 0;
    /* prettier-ignore */
    clip-path: polygon(
      -14% 0, 109.091% 0, 109.091% 14.286%, 100% 14.286%, 100% 28.571%,
      113.636% 28.571%, 113.636% 42.857%, 104.545% 42.857%, 104.545% 57.143%,
      113.636% 57.143%, 113.636% 71.429%, 100% 71.429%, 100% 85.714%,
      109.091% 85.714%, 109.091% 100%, -14% 100%
    );
  }
}

/* No bandana at all: it is only ever seen moving. */
@media (prefers-reduced-motion: reduce) {
  .i9k-bandana-avatar__bandana,
  .i9k-bandana-avatar__bandana--playing,
  .i9k-bandana-avatar__bandana--pixel.i9k-bandana-avatar__bandana--playing {
    opacity: 0;
    animation: none;
  }
}
</style>
