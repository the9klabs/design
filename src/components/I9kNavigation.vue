<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, useId, watch } from 'vue';

import I9kContainer from './I9kContainer.vue';
import I9kEdgeBlur from './I9kEdgeBlur.vue';

export interface I9kNavigationLink {
  id: string;
  label: string;
  href: string;
}
const props = withDefaults(
  defineProps<{
    links: I9kNavigationLink[];
    brandHref?: string;
    brandLabel?: string;
    compactAt?: number;
    expandAt?: number;
    linkComponent?: string | object | null;
    phoneMenu?: boolean;
    edgeBlur?: boolean;
    openLabel?: string;
    closeLabel?: string;
  }>(),
  {
    brandHref: '/',
    brandLabel: 'Home',
    compactAt: 72,
    expandAt: 24,
    linkComponent: null,
    phoneMenu: false,
    edgeBlur: false,
    openLabel: 'Open menu',
    closeLabel: 'Close menu',
  },
);
defineEmits<{ navigate: [link: I9kNavigationLink, event: MouseEvent] }>();
const isScrolled = ref(false);
const isCompact = ref(false);
const brandHref = computed(() => props.brandHref);
// Matches I9kLanguageSwitcher: without a link component the header stays plain
// anchors, so a router-less consumer needs no extra prop.
const tag = computed(() => props.linkComponent ?? 'a');
const handleScroll = () => {
  const offset = window.scrollY;
  isScrolled.value = offset > 0;
  if (offset > props.compactAt) isCompact.value = true;
  else if (offset < props.expandAt) isCompact.value = false;
};
onMounted(() => {
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
});
onUnmounted(() => window.removeEventListener('scroll', handleScroll));

// The phone menu is a disclosure, not a dialog: the links and actions are the
// bar's own, in DOM order after the button, so Tab walks into them.
const root = ref<HTMLElement | null>(null);
const toggle = ref<HTMLButtonElement | null>(null);
const endId = useId();
const isOpen = ref(false);
const close = () => {
  isOpen.value = false;
};
const handleKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape') return;
  close();
  toggle.value?.focus();
};
const handleOutsidePress = (event: Event) => {
  if (!root.value?.contains(event.target as Node)) close();
};
const handleFocusout = (event: FocusEvent) => {
  const next = event.relatedTarget as Node | null;
  if (next && !root.value?.contains(next)) close();
};
// Any link in the bar leaves the menu, the slots' included.
const handleEndClick = (event: MouseEvent) => {
  if ((event.target as Element).closest('a')) close();
};
let desktop: MediaQueryList | undefined;
const stopListening = () => {
  document.body.style.overflow = '';
  document.removeEventListener('keydown', handleKeydown);
  document.removeEventListener('pointerdown', handleOutsidePress);
  window.removeEventListener('popstate', close);
  desktop?.removeEventListener('change', close);
};
watch(isOpen, (open) => {
  if (!open) return stopListening();
  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('pointerdown', handleOutsidePress);
  window.addEventListener('popstate', close);
  desktop = window.matchMedia('(min-width: 769px)');
  desktop.addEventListener('change', close);
});
onUnmounted(() => {
  if (isOpen.value) stopListening();
});
</script>
<template>
  <header
    ref="root"
    class="navigation"
    :class="{
      'is-scrolled': isScrolled,
      'is-open': isOpen,
      'navigation--phone-menu': phoneMenu,
      'navigation--edge-blur': edgeBlur,
    }"
    @focusout="handleFocusout"
  >
    <I9kEdgeBlur v-if="phoneMenu || edgeBlur" class="navigation__blur" edge="top" />
    <I9kContainer as="nav" class="navigation__inner" :aria-label="brandLabel">
      <component
        :is="tag"
        class="navigation__brand"
        :to="linkComponent ? brandHref : undefined"
        :href="linkComponent ? undefined : brandHref"
        :aria-label="brandLabel"
        ><slot name="brand" :compact="isCompact"
      /></component>
      <button
        v-if="phoneMenu"
        ref="toggle"
        class="navigation__toggle"
        type="button"
        :aria-label="isOpen ? closeLabel : openLabel"
        :aria-expanded="isOpen ? 'true' : 'false'"
        :aria-controls="endId"
        @click="isOpen = !isOpen"
      >
        <span class="navigation__bars" aria-hidden="true"><span /><span /><span /></span>
      </button>
      <div :id="endId" class="navigation__end" @click="handleEndClick">
        <ul class="navigation__menu">
          <li v-for="link in links" :key="link.id">
            <component
              :is="tag"
              class="navigation__link"
              :to="linkComponent ? link.href : undefined"
              :href="linkComponent ? undefined : link.href"
              @click="$emit('navigate', link, $event)"
              >{{ link.label }}</component
            >
          </li>
        </ul>
        <div class="navigation__actions"><slot name="actions" :compact="isCompact" /></div>
      </div>
      <div v-if="$slots.pinned" class="navigation__pinned" @click="handleEndClick">
        <slot name="pinned" :compact="isCompact" />
      </div>
    </I9kContainer>
  </header>
</template>
<style scoped>
.navigation {
  position: sticky;
  top: 0;
  z-index: 100;
  transition:
    background 0.3s ease,
    box-shadow 0.3s ease;
}
.navigation.is-scrolled {
  background: var(--glass-bg);
  backdrop-filter: blur(var(--glass-blur));
  box-shadow: var(--shadow-sm);
}
/* The bar is an I9kContainer, so it sits in the shared page column and its
   brand starts where the page's headings do. */
.navigation__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-block: var(--spacing-8);
}
/* Pulled back by its own padding so the wordmark, not its hover box, lines up
   with the column's edge. */
.navigation__brand {
  padding: var(--spacing-4);
  margin-inline-start: calc(var(--spacing-4) * -1);
  color: inherit;
  text-decoration: none;
}
.navigation__end,
.navigation__menu,
.navigation__actions,
.navigation__pinned {
  display: flex;
  align-items: center;
}
.navigation__end {
  gap: var(--spacing-6);
  margin-inline-start: auto;
}
.navigation__pinned {
  margin-inline-start: var(--spacing-4);
}
.navigation__menu {
  flex-wrap: wrap;
  gap: var(--spacing-2);
  margin: 0;
  padding: 0;
  list-style: none;
}
.navigation__link {
  display: block;
  padding: var(--spacing-5);
  color: var(--theme-text-color);
  text-decoration: none;
  transition: color 0.2s ease;
}
.navigation__link:hover,
.navigation__link:focus-visible {
  color: var(--primary-text-color);
}
/* A router link marks its own active route: vue-router adds router-link-active
   for the whole branch and aria-current="page" only on an exact match, so the
   header highlights a section while a nested page inside it is open. Plain
   anchors match neither and are unaffected. */
.navigation__link.router-link-active,
.navigation__link[aria-current='page'] {
  color: var(--primary-text-color);
}
.navigation__toggle {
  display: none;
}
/* Behind the bar. It slides in from the edge once the page scrolls, where the
   plain bar turns to glass. */
.navigation__blur {
  z-index: -1;
  transform: translateY(-100%);
  transition: transform 0.3s ease;
}
.navigation--edge-blur.is-scrolled {
  background: none;
  backdrop-filter: none;
  box-shadow: none;
}
.navigation--edge-blur.is-scrolled .navigation__blur {
  transform: none;
}
@media (max-width: 768px) {
  .navigation__inner {
    padding-block: var(--spacing-6);
  }
  .navigation:not(.navigation--phone-menu) .navigation__menu {
    display: none;
  }

  /* The bar at the foot of the screen, under the thumb. Its second row holds
     the links and the actions, and is empty until the menu opens: the bar is
     pinned by its bottom edge, so the row grows it upward. */
  .navigation--phone-menu {
    position: fixed;
    top: auto;
    bottom: 0;
    inset-inline: 0;
    padding-block-end: env(safe-area-inset-bottom);
  }
  .navigation--phone-menu.is-scrolled {
    background: none;
    backdrop-filter: none;
    box-shadow: none;
  }
  .navigation--phone-menu .navigation__blur {
    --i9k-edge-blur-toward: to bottom;

    inset-block: auto 0;
    transform: none;
  }
  .navigation--phone-menu::after {
    position: absolute;
    z-index: -1;
    border-block-start: 1px solid var(--border-color);
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    background: var(--surface-color);
    box-shadow: var(--shadow-md);
    content: '';
    inset: 0;
    opacity: 0;
    transition: opacity 0.2s ease 0.15s;
  }
  /* Solid before the links arrive, and until they have gone. */
  .navigation--phone-menu.is-open::after {
    opacity: 1;
    transition: opacity 0.08s linear;
  }
  .navigation--phone-menu .navigation__inner {
    display: grid;
    padding-block: var(--spacing-5);
    align-items: start;
    grid-template-columns: 1fr auto auto;
    grid-template-rows: 2.75rem 0fr;
    transition: grid-template-rows var(--motion-duration-short) var(--motion-ease);
  }
  .navigation--phone-menu.is-open .navigation__inner {
    grid-template-rows: 2.75rem 1fr;
  }
  .navigation--phone-menu .navigation__brand {
    align-self: center;
    justify-self: start;
  }
  /* Beside the button, whatever the menu does. */
  .navigation--phone-menu .navigation__pinned {
    align-self: center;
    margin-inline: 0 var(--spacing-6);
    grid-area: 1 / 2;
  }
  .navigation__toggle {
    display: grid;
    grid-area: 1 / 3;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border: 0;
    border-radius: var(--radius-sm);
    /* Pulled back by its own padding so the lines, not the press area, sit on
       the column's edge. */
    margin-inline-end: calc((2.75rem - 22px) / -2);
    background: none;
    color: var(--theme-text-color);
    cursor: pointer;
    place-items: center;
  }
  .navigation__toggle:focus-visible {
    outline: 3px solid var(--focus-color);
    outline-offset: -3px;
  }
  /* Hidden, not only empty, so a closed menu is out of the tab order. It stays
     visible until the bar has closed over it. What has not risen yet is below
     the screen's edge, so nothing needs clipping, and the account menu in the
     actions can open past the sheet. */
  .navigation--phone-menu .navigation__end {
    display: block;
    min-height: 0;
    margin-inline-start: 0;
    grid-area: 2 / 1 / auto / -1;
    opacity: 0;
    transition:
      opacity 0.15s ease,
      visibility 0s var(--motion-duration-short);
    visibility: hidden;
  }
  .navigation--phone-menu.is-open .navigation__end {
    opacity: 1;
    transition-delay: 0s;
    visibility: visible;
  }
  .navigation--phone-menu .navigation__menu {
    display: grid;
    padding-block: var(--spacing-8) var(--spacing-11);
    gap: var(--spacing-4);
  }
  .navigation--phone-menu .navigation__link {
    padding: var(--spacing-3) 0;
    font-size: 1.75rem;
    font-weight: 600;
    line-height: 1.3;
  }
  .navigation--phone-menu .navigation__actions {
    padding-block: var(--spacing-8) var(--spacing-4);
    border-block-start: 1px solid var(--border-color);
  }
  /* A menu in the bar, such as I9kProfileMenu, opens upward: below it is the
     edge of the screen. */
  .navigation--phone-menu :deep(.i9k-profile-menu__panel) {
    inset-block: auto calc(100% + var(--spacing-4));
  }
  /* Past the menu button, to the column's edge, or it leaves a narrow screen. */
  .navigation--phone-menu .navigation__pinned :deep(.i9k-profile-menu__panel) {
    inset-inline-end: calc((2.75rem + 22px) / -2 - var(--spacing-6));
  }
  .navigation--phone-menu.is-open .navigation__menu li {
    animation: navigation-link var(--motion-duration-short) var(--motion-ease) backwards;
  }
  .navigation--phone-menu.is-open .navigation__menu li:nth-child(2) {
    animation-delay: 40ms;
  }
  .navigation--phone-menu.is-open .navigation__menu li:nth-child(3) {
    animation-delay: 80ms;
  }
  .navigation--phone-menu.is-open .navigation__menu li:nth-child(n + 4) {
    animation-delay: 120ms;
  }
}
/* A phone on its side: two columns, and scroll if that is still too tall. */
@media (max-width: 768px) and (max-height: 30rem) {
  .navigation--phone-menu .navigation__menu {
    grid-template-columns: 1fr 1fr;
  }
  .navigation--phone-menu.is-open .navigation__end {
    overflow-y: auto;
    max-height: calc(100dvh - 5rem);
  }
}
.navigation__bars {
  position: relative;
  display: block;
  width: 22px;
  height: 16px;
}
.navigation__bars span {
  position: absolute;
  top: 7px;
  left: 0;
  width: 100%;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
  transition:
    transform 0.25s ease,
    opacity 0.2s ease;
}
.navigation__bars span:first-child {
  transform: translateY(-7px);
}
.navigation__bars span:last-child {
  transform: translateY(7px);
}
.is-open .navigation__bars span:first-child {
  transform: rotate(45deg);
}
.is-open .navigation__bars span:nth-child(2) {
  opacity: 0;
}
.is-open .navigation__bars span:last-child {
  transform: rotate(-45deg);
}
@keyframes navigation-link {
  from {
    opacity: 0;
    transform: translateY(var(--spacing-8));
  }
}
@media (prefers-reduced-motion: reduce) {
  .navigation__blur,
  .navigation--phone-menu::after,
  .navigation--phone-menu .navigation__inner,
  .navigation--phone-menu .navigation__end,
  .navigation__bars span {
    transition: none;
  }
  .navigation--phone-menu.is-open .navigation__menu li {
    animation: none;
  }
}
</style>
