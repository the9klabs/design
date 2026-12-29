<script setup lang="ts">
defineProps<{ label: string }>();
</script>

<template>
  <div class="i9k-action-bar" role="group" :aria-label="label">
    <div v-if="$slots.status" class="i9k-action-bar__status"><slot name="status" /></div>
    <div class="i9k-action-bar__actions"><slot /></div>
  </div>
</template>

<style scoped>
.i9k-action-bar {
  position: sticky;
  z-index: 50; /* over the page's content, under I9kNavigation (100) */
  inset-block-end: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--component-gap-sm) var(--component-gap-lg);
  padding-block: var(--spacing-6) calc(env(safe-area-inset-bottom, 0px) + var(--spacing-6));
  border-block-start: 1px solid var(--border-color);
  background: var(--theme-bg-color);
}

.i9k-action-bar__status,
.i9k-action-bar__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--component-gap-sm);
  min-inline-size: 0;
}

.i9k-action-bar__actions {
  margin-inline-start: auto;
}
</style>
