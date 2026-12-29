<script setup lang="ts">
import I9kIcon, { type I9kIconName } from './I9kIcon.vue';

export interface I9kSocialLink {
  name: string;
  url: string;
  label?: string;
  icon?: I9kIconName;
}

const props = withDefaults(
  defineProps<{
    items: I9kSocialLink[];
    labels?: boolean;
    followLabel?: (platform: string) => string;
  }>(),
  {
    labels: false,
    followLabel: (platform: string) => `Follow on ${platform}`,
  },
);

defineEmits<{ click: [item: I9kSocialLink, event: MouseEvent] }>();

const visibleLabel = (item: I9kSocialLink) => item.label ?? item.name;

// A name that leaves out the text a link shows cannot be matched by voice control, which is told
// to click what the visitor sees.
const accessibleName = (item: I9kSocialLink) => {
  const name = props.followLabel(item.name);
  const visible = visibleLabel(item);
  if (!props.labels || name.toLowerCase().includes(visible.toLowerCase())) return name;
  return `${visible}, ${name}`;
};
</script>

<template>
  <ul class="social-links">
    <li v-for="item in items" :key="item.name">
      <a
        class="social-link"
        :class="{ 'has-label': labels }"
        :href="item.url"
        target="_blank"
        rel="noopener"
        :aria-label="accessibleName(item)"
        @click="$emit('click', item, $event)"
      >
        <slot name="icon" :item="item">
          <I9kIcon v-if="item.icon" :name="item.icon" :title="item.name" />
          <span v-else class="social-link__initial" aria-hidden="true">{{
            item.name.slice(0, 1)
          }}</span>
        </slot>
        <span v-if="labels" class="social-link-label">{{ visibleLabel(item) }}</span>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.social-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--spacing-4);
  margin: 0;
  padding: 0;
  list-style: none;
}
.social-link {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-3);
  padding: var(--spacing-4);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-pill);
  background: var(--surface-color);
  backdrop-filter: none;
  color: var(--theme-text-color);
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  transition: var(--transition);
}
.social-link.has-label {
  padding-inline: var(--spacing-6);
}
.social-link:hover {
  border-color: var(--primary-text-color);
  color: var(--primary-text-color);
  transform: translateY(var(--lift));
}
.social-link__initial {
  display: grid;
  width: 1em;
  height: 1em;
  font-size: 0.8em;
  place-items: center;
}

@media (prefers-reduced-motion: reduce) {
  .social-link {
    transition: none;
  }

  .social-link:hover {
    transform: none;
  }
}
</style>
