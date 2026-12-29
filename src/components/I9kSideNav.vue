<script setup lang="ts">
import { ref, watch } from 'vue';

import type { I9kSideNavGroup, I9kSideNavLink } from '../types/components';
import { linkAttrs, linkTag } from '../utils/links';
import I9kPixelIcon from './I9kPixelIcon.vue';

/**
 * A vertical list of section links for an app's sidebar (I9kSidebarLayout's
 * `sidebar` slot). The caller decides which link is current, because only it
 * knows its routes; the current link carries aria-current="page", which is
 * also what I9kSidebarLayout reads to scroll it into view. A group is a native
 * <details>, so it opens before the page's script starts.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    links: (I9kSideNavLink | I9kSideNavGroup)[];
    linkComponent?: string | object | null;
  }>(),
  { linkComponent: null },
);

const isGroup = (entry: I9kSideNavLink | I9kSideNavGroup): entry is I9kSideNavGroup =>
  'children' in entry;
const hasCurrent = (group: I9kSideNavGroup) => group.children.some((child) => child.current);
const currentGroup = () =>
  props.links.find((entry) => isGroup(entry) && hasCurrent(entry))?.id ?? null;

// The group being read opens; only the reader closes one.
const open = ref(new Set<string>());
watch(
  currentGroup,
  (id) => {
    if (id) open.value.add(id);
  },
  { immediate: true },
);

function onToggle(id: string, event: Event) {
  if ((event.currentTarget as HTMLDetailsElement).open) open.value.add(id);
  else open.value.delete(id);
}
</script>

<template>
  <nav class="i9k-side-nav" :aria-label="label">
    <ul class="i9k-side-nav__list">
      <li v-for="entry in links" :key="entry.id">
        <details
          v-if="isGroup(entry)"
          class="i9k-side-nav__group"
          :open="open.has(entry.id)"
          @toggle="onToggle(entry.id, $event)"
        >
          <summary
            class="i9k-side-nav__link"
            :class="{ 'i9k-side-nav__link--active': hasCurrent(entry) }"
          >
            <I9kPixelIcon v-if="entry.icon" :name="entry.icon" tone="neutral" />
            <span class="i9k-side-nav__label">{{ entry.label }}</span>
            <I9kPixelIcon class="i9k-side-nav__chevron" name="chevron" tone="neutral" />
          </summary>
          <ul class="i9k-side-nav__list i9k-side-nav__list--nested">
            <li v-for="child in entry.children" :key="child.id">
              <component
                :is="linkTag(linkComponent, child.href)"
                class="i9k-side-nav__link"
                v-bind="linkAttrs(linkComponent, child.href)"
                :aria-current="child.current ? 'page' : undefined"
              >
                <I9kPixelIcon
                  v-if="child.icon"
                  :name="child.icon"
                  :tone="child.current ? 'primary' : 'neutral'"
                />
                <span class="i9k-side-nav__label">{{ child.label }}</span>
              </component>
            </li>
          </ul>
        </details>
        <component
          :is="linkTag(linkComponent, entry.href)"
          v-else
          class="i9k-side-nav__link"
          v-bind="linkAttrs(linkComponent, entry.href)"
          :aria-current="entry.current ? 'page' : undefined"
        >
          <I9kPixelIcon
            v-if="entry.icon"
            :name="entry.icon"
            :tone="entry.current ? 'primary' : 'neutral'"
          />
          <span class="i9k-side-nav__label">{{ entry.label }}</span>
        </component>
      </li>
    </ul>
    <div v-if="$slots.footer" class="i9k-side-nav__footer">
      <slot name="footer" />
    </div>
  </nav>
</template>

<style scoped>
.i9k-side-nav {
  --i9k-side-nav-gap: var(--spacing-2);
  --i9k-side-nav-icon-size: 24px; /* I9kPixelIcon's one size */
  --i9k-side-nav-padding: var(--spacing-6);

  display: grid;
  gap: var(--spacing-8);
}

.i9k-side-nav__list {
  display: grid;
  gap: var(--i9k-side-nav-gap);
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Indented so the line below falls under the middle of the group's icon. */
.i9k-side-nav__list--nested {
  margin-block-start: var(--i9k-side-nav-gap);
  margin-inline-start: calc(var(--i9k-side-nav-padding) + var(--i9k-side-nav-icon-size) / 2);
}

/* The line that ties subpages to their group: one piece per row, so a label on
   two lines keeps it whole, and the last piece curves into its row. */
.i9k-side-nav__list--nested > li {
  position: relative;
  padding-inline-start: var(--spacing-4);
}

.i9k-side-nav__list--nested > li::before {
  position: absolute;
  inset-block: calc(-1 * var(--i9k-side-nav-gap)) 0;
  inset-inline-start: 0;
  inline-size: var(--spacing-4);
  border-inline-start: 2px solid var(--border-color);
  content: '';
  pointer-events: none;
}

.i9k-side-nav__list--nested > li:last-child::before {
  inset-block-end: 50%;
  border-block-end: 2px solid var(--border-color);
  border-end-start-radius: var(--radius-sm);
}

.i9k-side-nav__link {
  display: flex;
  gap: var(--spacing-6);
  align-items: center;
  padding: var(--spacing-4) var(--i9k-side-nav-padding);
  border-radius: var(--radius-pill);
  color: var(--text-color-light);
  cursor: pointer;
  font-weight: 500;
  list-style: none;
  text-decoration: none;
  transition:
    color 160ms ease,
    background-color 160ms ease;
}

.i9k-side-nav__link::-webkit-details-marker {
  display: none;
}

.i9k-side-nav__link:hover {
  background: var(--theme-bg-color);
  color: var(--text-color);
}

.i9k-side-nav__link:focus-visible {
  outline: 3px solid var(--focus-color);
  outline-offset: 2px;
}

.i9k-side-nav__link--active {
  color: var(--text-color);
  font-weight: 600;
}

.i9k-side-nav__link[aria-current='page'] {
  background: color-mix(in srgb, var(--primary-text-color) 12%, transparent);
  color: var(--primary-text-color);
  font-weight: 600;
}

.i9k-side-nav__label {
  flex: 1;
  min-inline-size: 0;
}

.i9k-side-nav__group[open] > .i9k-side-nav__link .i9k-side-nav__chevron {
  transform: scaleY(-1);
}

/* Forced colors drops the fill and the text color above, so there an outline
   inside the row marks the current link. */
@media (forced-colors: active) {
  .i9k-side-nav__link[aria-current='page']:not(:focus-visible) {
    outline: 2px solid CanvasText;
    outline-offset: -2px;
  }
}

.i9k-side-nav__footer {
  padding-inline: var(--i9k-side-nav-padding);
}

@media (prefers-reduced-motion: reduce) {
  .i9k-side-nav__link {
    transition: none;
  }
}
</style>
