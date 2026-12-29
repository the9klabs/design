<script setup lang="ts">
import I9kAccentText from './I9kAccentText.vue';

withDefaults(
  defineProps<{
    title: string;
    description?: string | null;
    id?: string | null;
    level?: 2 | 3 | 4 | 5 | 6;
    /** A short label above the title, such as the section's name on a long page. Shown in uppercase. */
    eyebrow?: string | null;
  }>(),
  { description: null, id: null, level: 2, eyebrow: null },
);
</script>

<template>
  <div class="section-heading">
    <p v-if="eyebrow" class="section-heading-eyebrow">{{ eyebrow }}</p>
    <component :is="`h${level}`" :id="id ?? undefined" class="section-heading-title"
      ><I9kAccentText :text="title"
    /></component>
    <p v-if="description" class="section-heading-description">{{ description }}</p>
  </div>
</template>

<style scoped>
.section-heading {
  margin-bottom: var(--spacing-13);
}
.section-heading-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
}
.section-heading-description {
  max-width: 62ch;
  margin: var(--spacing-4) 0 0;
  color: var(--text-color-light);
  line-height: 1.7;
}
.section-heading-eyebrow {
  margin: 0 0 var(--spacing-4);
  color: var(--text-color-light);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  line-height: 1.5;
  text-transform: uppercase;
}
/* The mono stack has no Arabic glyphs, and spacing pulls joined letters apart. */
.section-heading-eyebrow:where(:lang(ar), .i9k-arabic *) {
  font-family: var(--font-arabic-sans);
  letter-spacing: 0;
}
/* An anchor jump lands on the title, so leave room for a one-line eyebrow and its margin. */
.section-heading-eyebrow + .section-heading-title {
  scroll-margin-top: calc(0.75rem * 1.5 + var(--spacing-4));
}
@media (max-width: 991px) {
  .section-heading-title {
    font-size: 1.25rem;
  }
}
</style>
