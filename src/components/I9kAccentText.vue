<script setup lang="ts">
import { computed, toDisplayString } from 'vue';

import { splitAccentText } from '../utils/accentText';

const props = defineProps<{ text: string }>();

// Titles come from data, so a missing or numeric one renders as `{{ }}` would render it.
const segments = computed(() => splitAccentText(toDisplayString(props.text)));
</script>

<template>
  <template v-for="(segment, index) in segments" :key="index"
    ><em v-if="segment.accent" class="i9k-accent-text">{{ segment.text }}</em
    ><template v-else>{{ segment.text }}</template></template
  >
</template>

<style scoped>
.i9k-accent-text {
  color: var(--accent-text-color);
  font-style: normal;
}
</style>
