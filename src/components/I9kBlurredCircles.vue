<template>
  <div class="i9k-blurred-circles" aria-hidden="true">
    <i
      v-for="circle in 4"
      :key="circle"
      class="i9k-blurred-circle"
      :class="`i9k-blurred-circle--${circle}`"
    />
  </div>
</template>

<style scoped>
.i9k-blurred-circles {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.i9k-blurred-circle {
  position: absolute;
  /* A blurred 10% disc over a dark page has too few colour steps and shows
     rings. A gradient with the 10% baked in is dithered by the browser, so it
     fades smoothly. The padding grows the box around its centre for the
     falloff the blur used to spread past it. */
  box-sizing: content-box;
  padding: 160px;
  margin: -160px;
  border-radius: var(--radius-circle);
  background: radial-gradient(
    closest-side,
    color-mix(in srgb, var(--i9k-circle-color) 10%, transparent),
    color-mix(in srgb, var(--i9k-circle-color) 8%, transparent) 25%,
    color-mix(in srgb, var(--i9k-circle-color) 5%, transparent) 45%,
    color-mix(in srgb, var(--i9k-circle-color) 2.5%, transparent) 62%,
    color-mix(in srgb, var(--i9k-circle-color) 0.8%, transparent) 80%,
    transparent
  );
  animation: i9k-float 20s ease-in-out infinite;
}
.i9k-blurred-circle--1 {
  top: -100px;
  left: -100px;
  width: 500px;
  height: 500px;
  --i9k-circle-color: var(--primary-color);
  animation-duration: 15s;
}
.i9k-blurred-circle--2 {
  top: 50%;
  right: -100px;
  width: 400px;
  height: 400px;
  --i9k-circle-color: var(--accent-color);
}
.i9k-blurred-circle--3 {
  bottom: -50px;
  left: 20%;
  width: 300px;
  height: 300px;
  --i9k-circle-color: hsl(38 84% 68%);
  animation-duration: 25s;
}
.i9k-blurred-circle--4 {
  top: 30%;
  left: 40%;
  width: 350px;
  height: 350px;
  --i9k-circle-color: var(--primary-color);
  animation-duration: 18s;
}
@keyframes i9k-float {
  0%,
  100% {
    transform: translate(0) rotate(0);
  }
  50% {
    transform: translate(30px, 30px) rotate(180deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .i9k-blurred-circle {
    animation: none;
  }
}
</style>
