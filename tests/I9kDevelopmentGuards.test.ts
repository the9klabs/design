import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';
import { build, type InlineConfig } from 'vite';
import { h, type Component } from 'vue';

import { DEV_CHECK, keepDevCheck } from '../build/keep-dev-check';
import I9kField from '../src/components/I9kField.vue';
import I9kIconButton from '../src/components/I9kIconButton.vue';
import I9kInput from '../src/components/I9kInput.vue';
import I9kLevelMeter from '../src/components/I9kLevelMeter.vue';
import I9kPhoneInput from '../src/components/I9kPhoneInput.vue';
import I9kPixelMeter from '../src/components/I9kPixelMeter.vue';
import I9kSelect from '../src/components/I9kSelect.vue';
import I9kTextarea from '../src/components/I9kTextarea.vue';

async function buildModule(entry: string, config: InlineConfig) {
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    mode: 'production',
    ...config,
    build: {
      write: false,
      lib: { entry, formats: ['es'], fileName: 'module' },
      rollupOptions: { external: ['vue'] },
    },
  });
  const outputs = (Array.isArray(result) ? result : [result]).flatMap((buildResult) =>
    'output' in buildResult ? buildResult.output : [],
  );
  const module = outputs.find((output) => output.type === 'chunk');

  if (module?.type !== 'chunk') {
    throw new Error(`Vite did not emit a module for ${entry}`);
  }

  return module.code;
}

const component = (name: string) => resolve(`src/components/${name}.vue`);

/** What a site's bundler makes of a module of the package, in its production build. */
function buildForProduction(code: string) {
  const id = 'virtual:package-module';

  return buildModule(id, {
    define: { 'import.meta.env.DEV': 'false' },
    plugins: [
      {
        name: 'package-module',
        // Vite resolves a library's entry against the project folder first.
        resolveId: (source) => (source.endsWith(id) ? id : undefined),
        load: (source) => (source === id ? code : undefined),
      },
    ],
  });
}

describe('development warning guards', () => {
  it('removes both I9kField warnings from browser production output', async () => {
    const code = await buildModule(component('I9kField'), {
      define: { 'import.meta.env.DEV': 'false' },
      plugins: [vue()],
    });

    expect(code).not.toMatch(/console\.warn/);
    expect(code).not.toMatch(/process\.env/);
  });

  it.each(['I9kField', 'I9kIconButton', 'I9kInput', 'I9kTimelineCard'])(
    'leaves the %s check in the package for the site to answer',
    async (name) => {
      const code = await buildModule(component(name), { plugins: [vue(), keepDevCheck()] });

      expect(code).toMatch(/console\.warn/);
      // The minifier drops the parentheses where they are not needed.
      expect(code).toContain(DEV_CHECK.slice(1, -1));
      expect(code).not.toMatch(/__I9K_DEV__|process\.env/);

      expect(await buildForProduction(code)).not.toMatch(/console\.warn/);
    },
  );
});

describe('the development check', () => {
  // `import.meta.env` is missing without a bundler, and `import.meta` itself in a CommonJS bundle.
  it.each([undefined, {}, { DEV: false }])('is off, and throws nothing, for %j', (env) => {
    const read = new Function('meta', `return ${DEV_CHECK.replaceAll('import.meta', 'meta')}`);

    expect(read({ env })).toBeFalsy();
    expect(read({ env: { DEV: true } })).toBe(true);
  });
});

describe('development warnings', () => {
  let warn: MockInstance<typeof console.warn>;
  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    warn.mockRestore();
    document.body.innerHTML = '';
  });
  const warnings = () =>
    warn.mock.calls.map(([message]) => String(message)).filter((text) => text.startsWith('I9k'));
  const render = (content: () => ReturnType<typeof h>) =>
    mount({ render: content }, { attachTo: document.body });

  it.each<[string, Component, Record<string, unknown>]>([
    ['I9kIconButton', I9kIconButton, { icon: 'home' }],
    ['I9kLevelMeter', I9kLevelMeter, { value: 1 }],
    ['I9kPixelMeter', I9kPixelMeter, { value: 1 }],
    ['I9kField', I9kField, { label: null }],
  ])('%s warns about a missing label rather than break the page', (name, control, props) => {
    const wrapper = render(() => h(control, props));

    expect(wrapper.html()).toContain('i9k-');
    expect(warnings()).toEqual([expect.stringMatching(new RegExp(`^${name} requires .*label`))]);
  });

  const controls: [string, Component, Record<string, unknown>][] = [
    ['I9kInput', I9kInput, { modelValue: '' }],
    ['I9kTextarea', I9kTextarea, { modelValue: '' }],
    ['I9kSelect', I9kSelect, { modelValue: '' }],
    ['I9kPhoneInput', I9kPhoneInput, { modelValue: '', country: 'EG', countryLabel: 'Country' }],
  ];

  it.each(controls)('%s warns once when nothing names it', (name, control, props) => {
    render(() => h('div', [h('label', { for: 'control' }, ' '), h(control, props)]));

    expect(warnings()).toEqual([
      expect.stringMatching(new RegExp(`^${name} requires an accessible name`)),
    ]);
  });

  it.each(controls)('%s accepts a native label that points at it', (_name, control, props) => {
    render(() =>
      h('div', [h('label', { for: 'control' }, 'Name'), h(control, { ...props, id: 'control' })]),
    );

    expect(warnings()).toEqual([]);
  });

  it.each(controls.slice(0, 3))('%s accepts a native label around it', (_name, control, props) => {
    render(() => h('label', ['Name', h(control, props)]));

    expect(warnings()).toEqual([]);
  });

  it('does not take the mark of a required field for its name', () => {
    render(() => h(I9kInput, { modelValue: '', required: true }));

    expect(warnings()).toHaveLength(1);
  });
});
