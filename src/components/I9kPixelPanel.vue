<script setup lang="ts">
/**
 * The box around something a lesson gives the learner to take away: a prompt,
 * code, a link, a note, a quiz or a file. A pixel accent (showcase:
 * Foundations, Pixel accents), not a general panel: that is I9kPanel.
 */
import type { Component } from 'vue';

import type { I9kPixelPanelTone } from '../types/components';

withDefaults(
  defineProps<{
    as?: string | Component;
    tone?: I9kPixelPanelTone;
  }>(),
  {
    as: 'div',
    tone: 'neutral',
  },
);

defineSlots<{
  /** What the box holds: an I9kPixelIcon and a name. */
  bar?(): unknown;
  /** The bar's button, at its inline end. */
  action?(): unknown;
  default?(): unknown;
}>();
</script>

<template>
  <component :is="as" :class="['i9k-pixel-panel', `i9k-pixel-panel--${tone}`]">
    <div class="i9k-pixel-panel__edge">
      <div class="i9k-pixel-panel__box">
        <div v-if="$slots.bar || $slots.action" class="i9k-pixel-panel__bar">
          <slot name="bar" />
          <div v-if="$slots.action" class="i9k-pixel-panel__action"><slot name="action" /></div>
        </div>
        <div v-if="$slots.default" class="i9k-pixel-panel__body"><slot /></div>
      </div>
    </div>
  </component>
</template>

<style scoped>
/* One pixel is half of --pixel-size, as in I9kPixelIcon: the line's width and
   one step of the corners. The line is the edge's color showing around the box
   inside it, so it follows the steps, which a border would not. */
.i9k-pixel-panel {
  --i9k-pixel-panel-pixel: calc(var(--pixel-size) / 2);
  --i9k-pixel-panel-line: var(--border-color);
  --i9k-pixel-panel-bar-bg: var(--surface-sunken-color);
  --i9k-pixel-panel-padding: var(--spacing-6);
}

.i9k-pixel-panel__edge,
.i9k-pixel-panel__box,
.i9k-pixel-panel--primary::before {
  --i9k-pixel-panel-corner: calc(3 * var(--i9k-pixel-panel-pixel));

  clip-path: polygon(
    0 var(--i9k-pixel-panel-corner),
    var(--i9k-pixel-panel-pixel) var(--i9k-pixel-panel-corner),
    var(--i9k-pixel-panel-pixel) var(--i9k-pixel-panel-pixel),
    var(--i9k-pixel-panel-corner) var(--i9k-pixel-panel-pixel),
    var(--i9k-pixel-panel-corner) 0,
    calc(100% - var(--i9k-pixel-panel-corner)) 0,
    calc(100% - var(--i9k-pixel-panel-corner)) var(--i9k-pixel-panel-pixel),
    calc(100% - var(--i9k-pixel-panel-pixel)) var(--i9k-pixel-panel-pixel),
    calc(100% - var(--i9k-pixel-panel-pixel)) var(--i9k-pixel-panel-corner),
    100% var(--i9k-pixel-panel-corner),
    100% calc(100% - var(--i9k-pixel-panel-corner)),
    calc(100% - var(--i9k-pixel-panel-pixel)) calc(100% - var(--i9k-pixel-panel-corner)),
    calc(100% - var(--i9k-pixel-panel-pixel)) calc(100% - var(--i9k-pixel-panel-pixel)),
    calc(100% - var(--i9k-pixel-panel-corner)) calc(100% - var(--i9k-pixel-panel-pixel)),
    calc(100% - var(--i9k-pixel-panel-corner)) 100%,
    var(--i9k-pixel-panel-corner) 100%,
    var(--i9k-pixel-panel-corner) calc(100% - var(--i9k-pixel-panel-pixel)),
    var(--i9k-pixel-panel-pixel) calc(100% - var(--i9k-pixel-panel-pixel)),
    var(--i9k-pixel-panel-pixel) calc(100% - var(--i9k-pixel-panel-corner)),
    0 calc(100% - var(--i9k-pixel-panel-corner))
  );
}

.i9k-pixel-panel__edge {
  padding: var(--i9k-pixel-panel-pixel);
  background: var(--i9k-pixel-panel-line);
}

.i9k-pixel-panel__box {
  background: var(--surface-color);
}

/* A long name wraps: the clipped corners would cut off what overflows. */
.i9k-pixel-panel__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-3) var(--spacing-4);
  padding: var(--spacing-4);
  padding-inline-start: var(--spacing-6);
  background: var(--i9k-pixel-panel-bar-bg);
  overflow-wrap: anywhere;
}

.i9k-pixel-panel__bar:not(:last-child) {
  border-block-end: var(--i9k-pixel-panel-pixel) solid var(--i9k-pixel-panel-line);
}

.i9k-pixel-panel__action {
  flex: 0 0 auto;
  margin-inline-start: auto;
}

.i9k-pixel-panel__body {
  padding: var(--i9k-pixel-panel-padding);
}

/* The one to act on: a green window over a solid pixel shadow. */
.i9k-pixel-panel--primary {
  --i9k-pixel-panel-shadow: calc(2 * var(--pixel-size));
  --i9k-pixel-panel-line: var(--primary-text-color);
  --i9k-pixel-panel-bar-bg: var(--primary-color);

  position: relative;
  isolation: isolate;
  padding-block-end: var(--i9k-pixel-panel-shadow);
  padding-inline-end: var(--i9k-pixel-panel-shadow);
}

.i9k-pixel-panel--primary::before {
  position: absolute;
  z-index: -1;
  background: color-mix(in srgb, var(--primary-color) 60%, transparent);
  content: '';
  inset-block: var(--i9k-pixel-panel-shadow) 0;
  inset-inline: var(--i9k-pixel-panel-shadow) 0;
}

/* The light theme's focus color is the bar's own green. */
.i9k-pixel-panel--primary .i9k-pixel-panel__bar {
  --focus-color: var(--on-primary-color);

  color: var(--on-primary-color);
}

/* Forced colors drops the backgrounds that draw the line. */
@media (forced-colors: active) {
  .i9k-pixel-panel__box {
    border: 1px solid;
  }
}
</style>
