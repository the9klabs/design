<script setup lang="ts">
import { computed, useId } from 'vue';

import { SKY_GRID, skyDotsPath } from '../composables/i9kNinoSky';
import type { I9kComponentSize } from '../types/components';
import {
  DRIFT_MIN_DEPTH,
  DRIFT_TILE_HEIGHT,
  DRIFT_TILE_WIDTH,
  SNOWMAN_ROWS,
  driftRows,
  pineDots,
  pineRows,
  pixelPaths,
  winterPines,
} from '../utils/ninoSkyWinter';

/**
 * The land of I9kNinoSky's winter theme; internal to it. Still artwork the
 * server renders, placed with SVG attributes, never a style attribute, so it
 * works under a strict style-src CSP.
 */
const props = defineProps<{ height: I9kComponentSize }>();

const patternId = `i9k-nino-sky-drift-${useId()}`;
const drift = pixelPaths(driftRows());
const snowman = pixelPaths(SNOWMAN_ROWS);

/** Puts a piece of artwork's foot on the snow, centred on its own x. */
const stand = (rows: number, columns: number) =>
  `translate(${(-columns * SKY_GRID) / 2} ${-(rows + DRIFT_MIN_DEPTH) * SKY_GRID})`;

const pines = computed(() =>
  winterPines(props.height).map((pine) => {
    const rows = pineRows(pine.height);
    return {
      ...pine,
      transform: stand(rows.length, rows[0].length),
      dots: pine.far ? skyDotsPath(pineDots(pine.height)) : '',
      paths: pine.far ? [] : pixelPaths(rows),
    };
  }),
);
</script>

<template>
  <div class="i9k-nino-sky-winter" aria-hidden="true">
    <svg class="i9k-nino-sky-winter__land" width="100%" height="100%" shape-rendering="crispEdges">
      <defs>
        <pattern
          :id="patternId"
          patternUnits="userSpaceOnUse"
          :width="DRIFT_TILE_WIDTH"
          :height="DRIFT_TILE_HEIGHT"
          :patternTransform="`translate(0 ${-DRIFT_TILE_HEIGHT * SKY_GRID}) scale(${SKY_GRID})`"
        >
          <path
            v-for="path in drift"
            :key="path.tone"
            :class="`i9k-nino-sky-winter__pixels--${path.tone}`"
            :d="path.d"
          />
        </pattern>
      </defs>
      <svg
        v-for="pine in pines"
        :key="pine.x"
        :x="pine.x"
        y="100%"
        overflow="visible"
        :class="{ 'i9k-nino-sky-winter__wide': pine.wide }"
      >
        <g :transform="pine.transform">
          <path
            v-if="pine.far"
            class="i9k-nino-sky-winter__far"
            stroke-width="2"
            stroke-dasharray="2 2"
            :d="pine.dots"
          />
          <g v-else :transform="`scale(${SKY_GRID})`">
            <path
              v-for="path in pine.paths"
              :key="path.tone"
              :class="`i9k-nino-sky-winter__pixels--${path.tone}`"
              :d="path.d"
            />
          </g>
        </g>
      </svg>
      <svg y="100%" overflow="visible">
        <rect
          :y="-DRIFT_TILE_HEIGHT * SKY_GRID"
          width="100%"
          :height="DRIFT_TILE_HEIGHT * SKY_GRID"
          :fill="`url(#${patternId})`"
        />
      </svg>
      <svg x="33%" y="100%" overflow="visible">
        <g :transform="`${stand(SNOWMAN_ROWS.length, SNOWMAN_ROWS[0].length)} scale(${SKY_GRID})`">
          <path
            v-for="path in snowman"
            :key="path.tone"
            :class="`i9k-nino-sky-winter__pixels--${path.tone}`"
            :d="path.d"
          />
        </g>
      </svg>
    </svg>
  </div>
</template>

<style scoped>
.i9k-nino-sky-winter {
  --i9k-nino-sky-snow: hsl(212 50% 90%);
  --i9k-nino-sky-snow-shade: hsl(214 30% 66%);
  --i9k-nino-sky-ground: hsl(214 20% 20%);
  --i9k-nino-sky-pine: hsl(160 34% 30%);
  --i9k-nino-sky-pine-shade: hsl(164 36% 22%);
  --i9k-nino-sky-trunk: hsl(24 24% 26%);
  --i9k-nino-sky-dark: hsl(215 14% 34%);
  position: absolute;
  inset: 0 0 var(--i9k-nino-sky-land-inset, 0px);
  pointer-events: none;
}

/* Snow under the raised land, down to the sky's foot. */
.i9k-nino-sky-winter::after {
  position: absolute;
  inset-block-start: 100%;
  inset-inline: 0;
  block-size: var(--i9k-nino-sky-land-inset, 0px);
  background: var(--i9k-nino-sky-ground);
  content: '';
}

:global(html.light .i9k-nino-sky-winter) {
  --i9k-nino-sky-snow: hsl(212 52% 80%);
  --i9k-nino-sky-snow-shade: hsl(214 38% 70%);
  --i9k-nino-sky-ground: hsl(212 50% 92%);
  --i9k-nino-sky-pine: hsl(160 30% 40%);
  --i9k-nino-sky-pine-shade: hsl(164 32% 32%);
  --i9k-nino-sky-trunk: hsl(24 24% 40%);
  --i9k-nino-sky-dark: hsl(215 18% 28%);
}

.i9k-nino-sky-winter__land {
  display: block;
}

/* The planets swap sides on an Arabic page, and the land goes with them. */
.i9k-nino-sky-winter__land:dir(rtl) {
  transform: scaleX(-1);
}

.i9k-nino-sky-winter__far {
  stroke: var(--i9k-nino-sky-planet);
  stroke-opacity: 0.34;
}

.i9k-nino-sky-winter__pixels--w {
  stroke: var(--i9k-nino-sky-snow);
}

.i9k-nino-sky-winter__pixels--s {
  stroke: var(--i9k-nino-sky-snow-shade);
}

.i9k-nino-sky-winter__pixels--g {
  stroke: var(--i9k-nino-sky-ground);
}

.i9k-nino-sky-winter__pixels--p {
  stroke: var(--i9k-nino-sky-pine);
}

.i9k-nino-sky-winter__pixels--q {
  stroke: var(--i9k-nino-sky-pine-shade);
}

.i9k-nino-sky-winter__pixels--t {
  stroke: var(--i9k-nino-sky-trunk);
}

.i9k-nino-sky-winter__pixels--d {
  stroke: var(--i9k-nino-sky-dark);
}

.i9k-nino-sky-winter__pixels--n {
  stroke: var(--accent-color);
}

.i9k-nino-sky-winter__pixels--r {
  stroke: var(--primary-color);
}

@media (max-width: 768px) {
  .i9k-nino-sky-winter__wide {
    display: none;
  }
}
</style>
