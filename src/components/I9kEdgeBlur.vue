<script setup lang="ts">
withDefaults(defineProps<{ edge?: 'top' | 'bottom' }>(), { edge: 'bottom' });
</script>

<template>
  <div class="i9k-edge-blur" :class="`i9k-edge-blur--${edge}`" aria-hidden="true">
    <i v-for="layer in 4" :key="layer" class="i9k-edge-blur__layer" />
  </div>
</template>

<style scoped>
/* Never fade this with opacity, filter or mask on the root or an ancestor:
   each makes the layers blur only what is inside it, which is nothing. Move
   it out of view with transform instead. */
.i9k-edge-blur {
  --i9k-edge-blur-height: 8rem;
  --i9k-edge-blur-toward: to bottom;

  position: absolute;
  inset-block: auto 0;
  inset-inline: 0;
  height: var(--i9k-edge-blur-height);
  pointer-events: none;
}

.i9k-edge-blur--top {
  --i9k-edge-blur-toward: to top;

  inset-block: 0 auto;
}

.i9k-edge-blur__layer,
.i9k-edge-blur::after {
  position: absolute;
  inset: 0;
}

/* Each layer starts further in and blurs twice or more as much as the one
   before it, so the page dissolves toward the edge with no visible line. */
.i9k-edge-blur__layer {
  --i9k-edge-blur-mask: linear-gradient(
    var(--i9k-edge-blur-toward),
    transparent var(--i9k-edge-blur-from),
    #000 var(--i9k-edge-blur-to)
  );

  -webkit-backdrop-filter: blur(var(--i9k-edge-blur-radius));
  backdrop-filter: blur(var(--i9k-edge-blur-radius));
  -webkit-mask-image: var(--i9k-edge-blur-mask);
  mask-image: var(--i9k-edge-blur-mask);
}

.i9k-edge-blur__layer:nth-child(1) {
  --i9k-edge-blur-radius: calc(var(--glass-blur) / 12);
  --i9k-edge-blur-from: 0%;
  --i9k-edge-blur-to: 40%;
}

.i9k-edge-blur__layer:nth-child(2) {
  --i9k-edge-blur-radius: calc(var(--glass-blur) / 4);
  --i9k-edge-blur-from: 25%;
  --i9k-edge-blur-to: 65%;
}

.i9k-edge-blur__layer:nth-child(3) {
  --i9k-edge-blur-radius: calc(var(--glass-blur) / 2);
  --i9k-edge-blur-from: 50%;
  --i9k-edge-blur-to: 85%;
}

.i9k-edge-blur__layer:nth-child(4) {
  --i9k-edge-blur-radius: var(--glass-blur);
  --i9k-edge-blur-from: 70%;
  --i9k-edge-blur-to: 100%;
}

/* The page colour behind whatever sits on the edge, so it stays readable. */
.i9k-edge-blur::after {
  background: linear-gradient(
    var(--i9k-edge-blur-toward),
    transparent,
    color-mix(in srgb, var(--theme-bg-color) 85%, transparent)
  );
  content: '';
}
</style>
