<script setup lang="ts">
import { computed, ref, useId, type ComponentPublicInstance } from 'vue';

import { useDisclosurePanel } from '../composables/i9kDisclosurePanel';
import type { I9kMenuItem } from '../types/components';
import I9kButton from './I9kButton.vue';
import I9kIcon from './I9kIcon.vue';

const props = withDefaults(
  defineProps<{
    label: string;
    groups: I9kMenuItem[][];
    /** Which side of the button the panel opens on: `top` for a button at the bottom of the screen. */
    placement?: 'bottom' | 'top';
  }>(),
  { placement: 'bottom' },
);
const emit = defineEmits<{ select: [id: string] }>();

const shownGroups = computed(() => props.groups.filter((group) => group.length > 0));

// A disclosure of ordinary buttons, not an ARIA menu, as in I9kProfileMenu:
// Tab walks from the button into the panel.
const isOpen = ref(false);
const trigger = ref<HTMLElement | null>(null);
const setTrigger = (button: Element | ComponentPublicInstance | null) => {
  trigger.value = (button as ComponentPublicInstance | null)?.$el ?? null;
};
const panelId = useId();
const { root, handleKeydown, handleFocusout, closeAndRefocus } = useDisclosurePanel(
  isOpen,
  () => {
    isOpen.value = false;
  },
  trigger,
);

// Focus is back on the button before `select`, so an I9kModal the caller opens
// returns focus there when it closes.
const choose = (id: string) => {
  closeAndRefocus();
  emit('select', id);
};
</script>

<template>
  <div
    ref="root"
    :class="['i9k-menu', `i9k-menu--${placement}`]"
    @keydown="handleKeydown"
    @focusout="handleFocusout"
  >
    <I9kButton
      :ref="setTrigger"
      class="i9k-menu__trigger"
      :aria-expanded="isOpen ? 'true' : 'false'"
      :aria-controls="panelId"
      @click="isOpen = !isOpen"
    >
      {{ label }}
      <I9kIcon name="arrowDown" size="1em" />
    </I9kButton>

    <div :id="panelId" class="i9k-menu__panel" :hidden="!isOpen">
      <ul v-for="(group, index) in shownGroups" :key="index" class="i9k-menu__group">
        <li v-for="item in group" :key="item.id">
          <button
            type="button"
            class="i9k-menu__item"
            :data-menu-item="item.id"
            @click="choose(item.id)"
          >
            {{ item.label }}
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.i9k-menu {
  --i9k-menu-width: 17rem;

  position: relative;
  display: inline-flex;

  /* As tall as the button, so the panel hangs from it even in a stretching
     flex or grid parent. */
  block-size: fit-content;
}

/* Aligned to the button's inline end, so it opens inward from the end of a
   header in both reading directions. */
.i9k-menu__panel {
  position: absolute;
  z-index: 150;
  inset-block-start: calc(100% + var(--spacing-4));
  inset-inline-end: 0;
  width: min(var(--i9k-menu-width), calc(100vw - 2 * var(--spacing-8)));
  padding: var(--spacing-4);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  background: var(--theme-bg-color);
  box-shadow: var(--shadow-md);
}

.i9k-menu--top .i9k-menu__panel {
  inset-block: auto calc(100% + var(--spacing-4));
}

.i9k-menu__group {
  display: grid;
  margin: 0;
  padding: 0;
  gap: var(--spacing-1);
  list-style: none;
}

.i9k-menu__group + .i9k-menu__group {
  margin-block-start: var(--spacing-4);
  padding-block-start: var(--spacing-4);
  border-block-start: 1px solid var(--border-color);
}

.i9k-menu__item {
  width: 100%;
  padding: var(--spacing-3) var(--spacing-4);
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--theme-text-color);
  cursor: pointer;
  font: inherit;
  text-align: start;
}

.i9k-menu__item:hover {
  background: var(--surface-color);
  color: var(--primary-text-color);
}

.i9k-menu__item:focus-visible {
  outline: 3px solid var(--focus-color);
  outline-offset: 2px;
}
</style>
