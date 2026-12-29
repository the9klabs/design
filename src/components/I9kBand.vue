<script setup lang="ts">
/**
 * A neutral full-width band behind a section of a long page, painted from
 * inside the page column. The caller alternates it: wrap every other section.
 *
 * The green band is `I9kSection variant="primary" full-width`.
 */
import type { Component } from 'vue';

withDefaults(
  defineProps<{
    as?: string | Component;
  }>(),
  {
    as: 'div',
  },
);
</script>

<template>
  <component :is="as" class="i9k-band">
    <slot />
  </component>
</template>

<style scoped>
/* The box keeps its parent's width, so content stays on the page column, and
   only the fill bleeds. Border-image outset is ink overflow: it never widens
   the page into a horizontal scrollbar. The fill is the border-image alone: a
   background under the column too would antialias a fractional edge differently
   and leave a hairline. Longhands, because Prettier reads the `//` in the
   border-image shorthand as a comment. Padding, not margin, so two bands in a
   row meet. The fill is a tint, not a solid gray, so it also works inside the
   green I9kSection, and it steps past --surface-hover-color, which would hide a
   ghost button's hover. */
.i9k-band {
  --i9k-band-bg: color-mix(in srgb, var(--theme-text-color) 7%, transparent);
  --i9k-band-padding: var(--spacing-18);

  padding-block: var(--i9k-band-padding);
  border-image-source: conic-gradient(var(--i9k-band-bg) 0 0);
  border-image-slice: 0 fill;
  border-image-outset: 0 100vw;
}

/* The surface token: 7% of the text color would lift the band above its panels. */
:global(.dark .i9k-band) {
  --i9k-band-bg: var(--surface-color);
}

/* Forced colors keeps a border-image, and the band is decoration: drop it. */
@media (forced-colors: active) {
  .i9k-band {
    border-image-source: none;
  }
}
</style>
