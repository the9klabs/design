<script setup lang="ts">
import { computed } from 'vue';

import { I9K_PIXEL_ICONS } from '../icons/pixelIcons';
import type { I9kPixelIconTone } from '../types/components';
import type { I9kPixelIconName } from '../types/icons';

/**
 * A small pixel drawing of what a lesson holds or where a menu row leads, with
 * a light top edge and a dark bottom edge (showcase: Foundations, Pixel accents).
 * Always decorative: the text beside it says what it is. One size, 24px, so
 * each pixel of the 12 by 12 grid is a whole 2px.
 */
const props = withDefaults(
  defineProps<{
    name: I9kPixelIconName;
    tone?: I9kPixelIconTone;
  }>(),
  { tone: 'accent' },
);

// One path per ink, a run of equal pixels being one rectangle in it.
const inks = computed(() => {
  const paths = new Map<string, string>();
  I9K_PIXEL_ICONS[props.name].forEach((row, y) => {
    for (const run of row.matchAll(/([oldwk])\1*/g)) {
      const ink = run[1]!;
      const width = run[0].length;
      paths.set(ink, `${paths.get(ink) ?? ''}M${run.index} ${y}h${width}v1h-${width}z`);
    }
  });
  return [...paths];
});
</script>

<template>
  <svg
    :class="['i9k-pixel-icon', `i9k-pixel-icon--${tone}`]"
    viewBox="0 0 12 12"
    width="24"
    height="24"
    shape-rendering="crispEdges"
    aria-hidden="true"
    focusable="false"
  >
    <path v-for="[ink, d] in inks" :key="ink" :data-ink="ink" :d="d" />
  </svg>
</template>

<style scoped>
.i9k-pixel-icon {
  --i9k-pixel-icon-color: var(--accent-color);

  display: inline-block;
  flex: 0 0 auto;
  fill: var(--i9k-pixel-icon-color);
}

.i9k-pixel-icon--primary {
  --i9k-pixel-icon-color: var(--primary-text-color);
}

.i9k-pixel-icon--neutral {
  --i9k-pixel-icon-color: hsl(0 0% 55%);
}

.i9k-pixel-icon [data-ink='l'] {
  fill: color-mix(in srgb, var(--i9k-pixel-icon-color), white 30%);
}

.i9k-pixel-icon [data-ink='d'] {
  fill: color-mix(in srgb, var(--i9k-pixel-icon-color), black 30%);
}

.i9k-pixel-icon [data-ink='w'] {
  fill: white;
}

.i9k-pixel-icon [data-ink='k'] {
  fill: hsl(0 0% 10%);
}
</style>
