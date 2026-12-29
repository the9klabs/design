import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import postcss, { type Root, type Rule } from 'postcss';
import { describe, expect, it } from 'vitest';
import { build } from 'vite';

async function buildComponentStylesheet(componentName: string): Promise<Root> {
  const result = await build({
    configFile: false,
    logLevel: 'silent',
    plugins: [vue()],
    build: {
      write: false,
      lib: {
        entry: resolve(`src/components/${componentName}.vue`),
        formats: ['es'],
        fileName: componentName,
      },
      rollupOptions: {
        external: ['vue'],
      },
    },
  });
  const outputs = (Array.isArray(result) ? result : [result]).flatMap((buildResult) =>
    'output' in buildResult ? buildResult.output : [],
  );
  const stylesheet = outputs.find(
    (output) => output.type === 'asset' && output.fileName.endsWith('.css'),
  );

  if (stylesheet?.type !== 'asset') {
    throw new Error(`Vite did not emit the ${componentName} stylesheet`);
  }

  return postcss.parse(stylesheet.source.toString());
}

function hasDeclaration(rule: Rule, property: string, value: string) {
  return rule.nodes.some(
    (node) => node.type === 'decl' && node.prop === property && node.value === value,
  );
}

function hasHalfOpacity(rule: Rule) {
  return rule.nodes.some(
    (node) => node.type === 'decl' && node.prop === 'opacity' && Number(node.value) === 0.5,
  );
}

function findRule(stylesheet: Root, property: string, value: string, selectorPart: string) {
  let match: Rule | undefined;

  stylesheet.walkRules((rule) => {
    if (rule.selector.includes(selectorPart) && hasDeclaration(rule, property, value)) {
      match = rule;
    }
  });

  return match;
}

describe('native component compiled styles', () => {
  it('preserves the school checkbox spacing, selected fill, and focus treatment', async () => {
    const stylesheet = await buildComponentStylesheet('I9kCheckboxGroup');

    expect(
      findRule(stylesheet, 'padding', 'var(--spacing-7) 0', '.i9k-checkbox-group__option'),
    ).toBeDefined();
    expect(
      findRule(stylesheet, 'font-size', '1.08rem', '.i9k-checkbox-group__legend'),
    ).toBeDefined();
    expect(
      findRule(
        stylesheet,
        'background',
        'var(--primary-color)',
        ':checked+.i9k-checkbox-group__mark',
      ),
    ).toBeDefined();
    expect(
      findRule(
        stylesheet,
        'outline',
        '3px solid var(--focus-color)',
        ':focus-visible+.i9k-checkbox-group__mark',
      ),
    ).toBeDefined();
  });

  // jsdom has no layout, so these pin the rules. Without them a hidden element is placed against
  // the page: focusing it scrolls nothing, and a long scroller makes the page itself longer.
  it.each([
    ['I9kCheckboxGroup', '.i9k-checkbox-group'],
    ['I9kRadioGroup', '.i9k-radio-group'],
  ])('lays the hidden input of %s over its whole option', async (component, block) => {
    const stylesheet = await buildComponentStylesheet(component);

    expect(findRule(stylesheet, 'position', 'relative', `${block}__option`)).toBeDefined();
    expect(findRule(stylesheet, 'inset', '0', `${block}__input`)).toBeDefined();
    expect(findRule(stylesheet, 'height', '100%', `${block}__input`)).toBeDefined();
    expect(findRule(stylesheet, 'height', '1px', 'input')).toBeUndefined();
  });

  it('keeps the visually hidden text of a chat inside its log', async () => {
    const stylesheet = await buildComponentStylesheet('I9kChat');

    expect(findRule(stylesheet, 'position', 'relative', '.i9k-chat__log')).toBeDefined();
  });

  it.each([
    ['I9kInput', '.i9k-input'],
    ['I9kTextarea', '.i9k-textarea'],
    ['I9kPhoneInput', '.i9k-phone-input__number'],
    ['I9kChatComposer', '.i9k-chat-composer__field'],
  ])('gives the %s placeholder the theme color for quiet text', async (component, field) => {
    const stylesheet = await buildComponentStylesheet(component);
    const rule = findRule(stylesheet, 'color', 'var(--text-color-light)', '::placeholder');

    expect(rule?.selector).toContain(field);
    expect(rule && hasDeclaration(rule, 'opacity', '1')).toBe(true);
  });

  it('draws the ChatComposer focus ring around the composer in the focus color', async () => {
    const stylesheet = await buildComponentStylesheet('I9kChatComposer');
    const ring = '2px solid var(--focus-color)';

    expect(
      findRule(stylesheet, 'outline', ring, ':has(.i9k-chat-composer__field:focus-visible)'),
    ).toBeDefined();
    expect(
      findRule(
        stylesheet,
        'outline',
        '3px solid var(--focus-color)',
        '.i9k-chat-composer__send[data-v',
      ),
    ).toBeDefined();
  });

  it('renders a custom aligned default radio while keeping card marks hidden', async () => {
    const stylesheet = await buildComponentStylesheet('I9kRadioGroup');

    expect(
      findRule(
        stylesheet,
        'grid-template-columns',
        'var(--i9k-radio-mark-size) minmax(0, 1fr)',
        '--default .i9k-radio-group__option',
      ),
    ).toBeDefined();
    expect(
      findRule(stylesheet, 'border-radius', 'var(--radius-circle)', '.i9k-radio-group__mark'),
    ).toBeDefined();
    expect(
      findRule(
        stylesheet,
        'outline',
        '3px solid var(--focus-color)',
        ':focus-visible+.i9k-radio-group__mark',
      ),
    ).toBeDefined();
    expect(findRule(stylesheet, 'display', 'none', '--card .i9k-radio-group__mark')).toBeDefined();
  });

  it.each([
    ['I9kInput', '.i9k-input'],
    ['I9kTextarea', '.i9k-textarea'],
    ['I9kSelect', '.i9k-select'],
  ])('fades a disabled %s, so it does not look editable', async (name, selector) => {
    const stylesheet = await buildComponentStylesheet(name);
    let disabledRule: Rule | undefined;

    stylesheet.walkRules((rule) => {
      if (rule.selector.startsWith(selector) && rule.selector.endsWith(':disabled')) {
        disabledRule = rule;
      }
    });

    expect(disabledRule && hasHalfOpacity(disabledRule)).toBe(true);
    expect(disabledRule && hasDeclaration(disabledRule, 'cursor', 'not-allowed')).toBe(true);
  });

  it('lets a multiline ChatComposer take the height of its text where browsers can', async () => {
    const stylesheet = await buildComponentStylesheet('I9kChatComposer');

    expect(
      findRule(stylesheet, 'field-sizing', 'content', '.i9k-chat-composer__field'),
    ).toBeDefined();
  });

  it('retains RadioGroup scope attributes for selected cards and reduced-motion hover', async () => {
    const stylesheet = await buildComponentStylesheet('I9kRadioGroup');
    let selectedRule: Rule | undefined;
    let reducedMotionRule: Rule | undefined;

    stylesheet.walkRules((rule) => {
      if (rule.selector.includes(':has(input:checked)')) selectedRule = rule;
      if (
        rule.selector.includes('.i9k-radio-group__option') &&
        rule.selector.includes(':hover') &&
        rule.parent?.type === 'atrule' &&
        rule.parent.name === 'media' &&
        rule.parent.params.includes('prefers-reduced-motion') &&
        hasDeclaration(rule, 'transform', 'none')
      ) {
        reducedMotionRule = rule;
      }
    });

    expect(selectedRule?.selector).toMatch(
      /\.i9k-radio-group__option\[data-v-[^\]]+\]:has\(input:checked\)/,
    );
    expect(reducedMotionRule?.selector).toMatch(
      /\.i9k-radio-group__option\[data-v-[^\]]+\]:not\(:has\(input:disabled\)\):hover/,
    );
  });

  it('styles disabled card groups and options without removing enabled interaction', async () => {
    const stylesheet = await buildComponentStylesheet('I9kRadioGroup');
    let enabledOptionRule: Rule | undefined;
    let enabledHoverRule: Rule | undefined;
    let disabledGroupRule: Rule | undefined;
    let disabledOptionRule: Rule | undefined;

    stylesheet.walkRules((rule) => {
      if (
        rule.selector.includes('--card') &&
        rule.selector.includes('__option') &&
        hasDeclaration(rule, 'cursor', 'pointer')
      ) {
        enabledOptionRule = rule;
      }
      if (rule.selector.includes(':not(:has(input:disabled)):hover')) enabledHoverRule = rule;
      if (rule.selector.includes('--card') && rule.selector.includes(':disabled')) {
        if (hasHalfOpacity(rule) && hasDeclaration(rule, 'cursor', 'not-allowed')) {
          disabledGroupRule = rule;
        }
      }
      if (rule.selector.includes(':has(input:disabled)')) {
        if (hasHalfOpacity(rule) && hasDeclaration(rule, 'cursor', 'not-allowed')) {
          disabledOptionRule = rule;
        }
      }
    });

    expect(enabledOptionRule && hasDeclaration(enabledOptionRule, 'cursor', 'pointer')).toBe(true);
    expect(enabledHoverRule).toBeDefined();
    expect(disabledGroupRule).toBeDefined();
    expect(disabledOptionRule).toBeDefined();
  });
});
