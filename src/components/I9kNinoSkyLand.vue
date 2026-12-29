<script setup lang="ts">
import { computed, useId } from 'vue';

import { SKY_GRID } from '../composables/i9kNinoSky';
import type { I9kComponentSize, I9kNinoSkyTheme } from '../types/components';
import { ninoSkyLand, pixelPaths } from '../utils/ninoSkyLand';

/**
 * The land under I9kNinoSky's themes; internal to it. Still artwork the server
 * renders, placed with SVG attributes, never a style attribute, so it works
 * under a strict style-src CSP.
 */
const props = defineProps<{
  theme: Exclude<I9kNinoSkyTheme, 'night'>;
  height: I9kComponentSize;
}>();

const patternId = `i9k-nino-sky-ground-${useId()}`;
const land = computed(() => ninoSkyLand(props.theme, props.height));
const ground = computed(() => ({
  paths: pixelPaths(land.value.ground),
  width: land.value.ground[0].length,
  height: land.value.ground.length,
}));
const layers = computed(() => [
  { name: 'behind', pieces: land.value.behind },
  { name: 'front', pieces: land.value.front },
]);
</script>

<template>
  <div class="i9k-nino-sky-land" :class="`i9k-nino-sky-land--${theme}`" aria-hidden="true">
    <!-- The per-theme class is the name winter's land had: 9k.school looks for it. -->
    <svg
      class="i9k-nino-sky-land__scene"
      :class="`i9k-nino-sky-${theme}__land`"
      width="100%"
      height="100%"
      shape-rendering="crispEdges"
    >
      <defs>
        <!-- The spare empty row keeps the tile's foot from showing over its top edge on a scaled page. -->
        <pattern
          :id="patternId"
          patternUnits="userSpaceOnUse"
          :width="ground.width"
          :height="ground.height + 1"
          :patternTransform="`translate(0 ${-ground.height * SKY_GRID}) scale(${SKY_GRID})`"
        >
          <path
            v-for="path in ground.paths"
            :key="path.tone"
            :class="`i9k-nino-sky-land__tone--${path.tone}`"
            :d="path.d"
          />
        </pattern>
      </defs>
      <template v-for="layer in layers" :key="layer.name">
        <svg v-if="layer.name === 'front'" y="100%" overflow="visible">
          <rect
            :y="-ground.height * SKY_GRID"
            width="100%"
            :height="ground.height * SKY_GRID"
            :fill="`url(#${patternId})`"
          />
        </svg>
        <svg
          v-for="(piece, index) in layer.pieces"
          :key="index"
          :x="piece.x"
          :y="piece.hangs ? 0 : '100%'"
          overflow="visible"
          :class="{
            'i9k-nino-sky-land__text': piece.text,
            'i9k-nino-sky-land__piece--far': piece.far,
            'i9k-nino-sky-land__piece--wide': piece.wide,
          }"
        >
          <g :transform="piece.transform">
            <path
              v-for="path in piece.paths"
              :key="path.tone"
              :class="`i9k-nino-sky-land__tone--${path.tone}`"
              :d="path.d"
            />
          </g>
        </svg>
      </template>
    </svg>
  </div>
</template>

<style scoped>
/* One colour per tone of the artwork in ninoSkyLand.ts. Every land has a lit
   crest, a shade, the ground, and trees near and far; the rest are what its
   theme's own artwork needs. */
.i9k-nino-sky-land {
  position: absolute;
  inset: 0 0 var(--i9k-nino-sky-land-inset, 0px);
  pointer-events: none;
}

/* Ground under the raised land, down to the sky's foot. */
.i9k-nino-sky-land::after {
  position: absolute;
  inset-block-start: 100%;
  inset-inline: 0;
  block-size: var(--i9k-nino-sky-land-inset, 0px);
  background: var(--i9k-nino-sky-ground);
  content: '';
}

.i9k-nino-sky-land--winter {
  --i9k-nino-sky-light: hsl(212 50% 90%);
  --i9k-nino-sky-shade: hsl(214 30% 66%);
  --i9k-nino-sky-ground: hsl(214 20% 20%);
  --i9k-nino-sky-tree: hsl(168 32% 38%);
  --i9k-nino-sky-tree-far: hsl(200 18% 30%);
  --i9k-nino-sky-dark: hsl(215 14% 34%);
}

:global(html.light .i9k-nino-sky-land--winter) {
  --i9k-nino-sky-light: hsl(212 52% 80%);
  --i9k-nino-sky-shade: hsl(214 38% 70%);
  --i9k-nino-sky-ground: hsl(212 50% 92%);
  --i9k-nino-sky-tree: hsl(160 34% 32%);
  --i9k-nino-sky-tree-far: hsl(190 16% 62%);
  --i9k-nino-sky-dark: hsl(215 18% 28%);
}

/* Blossom and tulips (1), their shade and the butterfly (2), flower hearts (glow). */
.i9k-nino-sky-land--spring {
  --i9k-nino-sky-light: hsl(108 34% 52%);
  --i9k-nino-sky-shade: hsl(118 32% 38%);
  --i9k-nino-sky-ground: hsl(132 24% 16%);
  --i9k-nino-sky-tree: hsl(22 24% 46%);
  --i9k-nino-sky-tree-far: hsl(330 10% 34%);
  --i9k-nino-sky-dark: hsl(260 16% 70%);
  --i9k-nino-sky-first: hsl(342 78% 78%);
  --i9k-nino-sky-second: hsl(330 46% 58%);
  --i9k-nino-sky-glow: hsl(46 92% 62%);
}

:global(html.light .i9k-nino-sky-land--spring) {
  --i9k-nino-sky-light: hsl(112 34% 58%);
  --i9k-nino-sky-shade: hsl(122 32% 40%);
  --i9k-nino-sky-ground: hsl(108 40% 86%);
  --i9k-nino-sky-tree: hsl(22 30% 36%);
  --i9k-nino-sky-tree-far: hsl(330 14% 66%);
  --i9k-nino-sky-dark: hsl(260 18% 32%);
  --i9k-nino-sky-first: hsl(342 74% 66%);
  --i9k-nino-sky-second: hsl(330 48% 52%);
  --i9k-nino-sky-glow: hsl(42 92% 52%);
}

/* Fronds (1), coconuts (2) and the sea. */
.i9k-nino-sky-land--summer {
  --i9k-nino-sky-light: hsl(190 44% 84%);
  --i9k-nino-sky-shade: hsl(196 48% 48%);
  --i9k-nino-sky-ground: hsl(36 24% 26%);
  --i9k-nino-sky-fleck: hsl(38 32% 42%);
  --i9k-nino-sky-tree: hsl(28 28% 48%);
  --i9k-nino-sky-tree-far: hsl(32 12% 34%);
  --i9k-nino-sky-dark: hsl(30 10% 58%);
  --i9k-nino-sky-first: hsl(150 40% 42%);
  --i9k-nino-sky-second: hsl(28 42% 40%);
  --i9k-nino-sky-water: hsl(204 48% 24%);
}

:global(html.light .i9k-nino-sky-land--summer) {
  --i9k-nino-sky-light: hsl(196 46% 84%);
  --i9k-nino-sky-shade: hsl(196 56% 88%);
  --i9k-nino-sky-ground: hsl(42 62% 84%);
  --i9k-nino-sky-fleck: hsl(36 44% 68%);
  --i9k-nino-sky-tree: hsl(28 34% 38%);
  --i9k-nino-sky-tree-far: hsl(32 16% 66%);
  --i9k-nino-sky-dark: hsl(30 12% 36%);
  --i9k-nino-sky-first: hsl(152 46% 30%);
  --i9k-nino-sky-second: hsl(28 46% 32%);
  --i9k-nino-sky-water: hsl(198 56% 72%);
}

/* Leaves in orange (1), rust (2) and gold (fleck). */
.i9k-nino-sky-land--autumn {
  --i9k-nino-sky-light: hsl(28 42% 42%);
  --i9k-nino-sky-shade: hsl(96 22% 40%);
  --i9k-nino-sky-ground: hsl(20 22% 17%);
  --i9k-nino-sky-fleck: hsl(42 70% 52%);
  --i9k-nino-sky-tree: hsl(22 20% 46%);
  --i9k-nino-sky-tree-far: hsl(20 10% 32%);
  --i9k-nino-sky-first: hsl(28 84% 56%);
  --i9k-nino-sky-second: hsl(10 62% 44%);
}

:global(html.light .i9k-nino-sky-land--autumn) {
  --i9k-nino-sky-light: hsl(28 48% 62%);
  --i9k-nino-sky-shade: hsl(96 28% 34%);
  --i9k-nino-sky-ground: hsl(32 46% 86%);
  --i9k-nino-sky-fleck: hsl(42 78% 52%);
  --i9k-nino-sky-tree: hsl(22 26% 34%);
  --i9k-nino-sky-tree-far: hsl(22 14% 66%);
  --i9k-nino-sky-first: hsl(26 86% 52%);
  --i9k-nino-sky-second: hsl(10 64% 44%);
}

/* Houses are the trees' tone and mosques the dark one; then brass (fleck), light
   (glow) and red glass (2). The chains fade in from the top edge, as the stars do. */
.i9k-nino-sky-land--ramadan {
  --i9k-nino-sky-light: hsl(36 26% 38%);
  --i9k-nino-sky-shade: hsl(40 24% 46%);
  --i9k-nino-sky-ground: hsl(32 18% 15%);
  --i9k-nino-sky-fleck: hsl(38 62% 50%);
  --i9k-nino-sky-tree: hsl(228 20% 23%);
  --i9k-nino-sky-dark: hsl(228 20% 33%);
  --i9k-nino-sky-second: hsl(352 62% 46%);
  --i9k-nino-sky-glow: hsl(44 96% 66%);
}

.i9k-nino-sky-land--ramadan .i9k-nino-sky-land__scene {
  -webkit-mask-image: linear-gradient(to bottom, transparent, #000 20%);
  mask-image: linear-gradient(to bottom, transparent, #000 20%);
}

:global(html.light .i9k-nino-sky-land--ramadan) {
  --i9k-nino-sky-light: hsl(38 40% 68%);
  --i9k-nino-sky-shade: hsl(38 28% 56%);
  --i9k-nino-sky-ground: hsl(40 44% 87%);
  --i9k-nino-sky-fleck: hsl(36 72% 42%);
  --i9k-nino-sky-tree: hsl(226 26% 78%);
  --i9k-nino-sky-dark: hsl(226 24% 64%);
  --i9k-nino-sky-second: hsl(352 62% 46%);
  --i9k-nino-sky-glow: hsl(45 100% 70%);
}

.i9k-nino-sky-land__scene {
  display: block;
}

/* The planets swap sides on an Arabic page, and the land goes with them. */
.i9k-nino-sky-land__scene:dir(rtl) {
  transform: scaleX(-1);
}

.i9k-nino-sky-land__text {
  fill: none;
  stroke-width: 1.8px;
  shape-rendering: geometricPrecision;
}

.i9k-nino-sky-land__tone--w {
  stroke: var(--i9k-nino-sky-light);
}

.i9k-nino-sky-land__tone--s {
  stroke: var(--i9k-nino-sky-shade);
}

.i9k-nino-sky-land__tone--g {
  stroke: var(--i9k-nino-sky-ground);
}

.i9k-nino-sky-land__tone--k {
  stroke: var(--i9k-nino-sky-fleck);
}

.i9k-nino-sky-land__tone--d {
  stroke: var(--i9k-nino-sky-dark);
}

.i9k-nino-sky-land__tone--t {
  stroke: var(--i9k-nino-sky-tree);
}

.i9k-nino-sky-land__tone--p {
  stroke: var(--i9k-nino-sky-first);
}

.i9k-nino-sky-land__tone--q {
  stroke: var(--i9k-nino-sky-second);
}

.i9k-nino-sky-land__tone--b {
  stroke: var(--i9k-nino-sky-water);
}

.i9k-nino-sky-land__tone--y {
  stroke: var(--i9k-nino-sky-glow);
}

.i9k-nino-sky-land__tone--n {
  stroke: var(--accent-color);
}

.i9k-nino-sky-land__tone--r {
  stroke: var(--primary-color);
}

.i9k-nino-sky-land__piece--far path {
  stroke-opacity: 0.5;
}

.i9k-nino-sky-land__piece--far .i9k-nino-sky-land__tone--t {
  stroke: var(--i9k-nino-sky-tree-far);
  stroke-opacity: 1;
}

@media (max-width: 768px) {
  .i9k-nino-sky-land__piece--wide {
    display: none;
  }
}
</style>
