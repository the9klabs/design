import type { Plugin } from 'vite';

// Survives the build because nothing defines it; the output gets the check back in its place.
const PLACEHOLDER = '__I9K_DEV__';

// `import.meta.env` is Vite's, so it has to be looked for first. `import.meta.env?.DEV` would say
// the same, but older versions of Rspack compile that to `undefined.DEV`, which throws.
export const DEV_CHECK = '(import.meta.env && import.meta.env.DEV)';

// The components warn about mistakes such as a missing label, behind `import.meta.env.DEV`.
// Vite's library build would answer that itself, with `false`, and drop every warning from the
// package. This leaves the question in `dist/` for each site's own bundler: true in its dev
// server, false in its production build, which then drops the warnings. Where there is no
// `import.meta.env`, as in a page without a bundler, nothing is logged and nothing breaks.
export function keepDevCheck(): Plugin {
  return {
    name: 'i9k-keep-dev-check',
    apply: 'build',
    config(config) {
      return config.build?.lib ? { define: { 'import.meta.env.DEV': PLACEHOLDER } } : undefined;
    },
    renderChunk(code) {
      if (!code.includes(PLACEHOLDER)) return null;
      return { code: code.replaceAll(PLACEHOLDER, DEV_CHECK), map: null };
    },
  };
}
