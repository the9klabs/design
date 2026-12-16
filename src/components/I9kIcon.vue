<script setup lang="ts">
import { computed } from 'vue';

import icons from '../icons/paths.json';
import type { I9kIconName } from '../types/icons';

export type { I9kIconName } from '../types/icons';
type IconDefinition = string | { viewBox: string; path: string };

const props = withDefaults(
  defineProps<{
    name: I9kIconName;
    title?: string;
    desc?: string;
    size?: string | number;
  }>(),
  { title: '', desc: '', size: '1.2em' },
);

// Computed, so a caller can swap the glyph in place (a copy button showing a
// check once it has copied) without remounting the element that holds focus.
const icon = computed(() => icons[props.name] as IconDefinition);
const viewBox = computed(() => (typeof icon.value === 'string' ? '0 0 24 24' : icon.value.viewBox));
const path = computed(() => (typeof icon.value === 'string' ? icon.value : icon.value.path));
const isDecorative = computed(() => !props.title && !props.desc);
</script>

<template>
  <svg
    class="i9k-icon"
    :viewBox="viewBox"
    :width="size"
    :height="size"
    :role="isDecorative ? undefined : 'img'"
    :aria-hidden="isDecorative ? 'true' : undefined"
    v-bind="$attrs"
  >
    <title v-if="title">{{ title }}</title>
    <desc v-if="desc">{{ desc }}</desc>
    <path :d="path" />
  </svg>
</template>

<style scoped>
.i9k-icon {
  display: inline-block;
  flex: 0 0 auto;
  fill: currentColor;
  color: inherit;
  vertical-align: -0.125em;
}
</style>
