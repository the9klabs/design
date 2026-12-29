import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import postcss, { type Rule } from 'postcss';
import { describe, expect, it } from 'vitest';
import { parse } from 'vue/compiler-sfc';

const directory = resolve('src/components');

/** Every rule of every component, in source order, with the declarations it makes. */
const rules = readdirSync(directory)
  .filter((fileName) => fileName.endsWith('.vue'))
  .flatMap((fileName) => {
    const { descriptor } = parse(readFileSync(resolve(directory, fileName), 'utf8'));
    const found: { fileName: string; selector: string; values: Record<string, string> }[] = [];

    for (const style of descriptor.styles) {
      postcss.parse(style.content).walkRules((rule: Rule) => {
        const values: Record<string, string> = {};
        rule.each((node) => {
          if (node.type === 'decl') values[node.prop] = node.value;
        });
        found.push({ fileName, selector: rule.selector.replace(/\s+/g, ' '), values });
      });
    }

    return found;
  });

function valueOf(fileName: string, selector: string, property: string) {
  return rules.find(
    (rule) =>
      rule.fileName === `${fileName}.vue` &&
      rule.selector.includes(selector) &&
      property in rule.values,
  )?.values[property];
}

describe('component states', () => {
  it('marks an invalid field in the error color', () => {
    const invalid = rules.filter(
      ({ selector, values }) => /invalid/.test(selector) && 'border-color' in values,
    );

    expect(invalid.map(({ fileName }) => fileName)).toContain('I9kChatComposer.vue');
    expect(invalid.filter(({ values }) => values['border-color'] !== 'var(--error-color)')).toEqual(
      [],
    );
  });

  // The brand green keeps its lightness in the dark theme, where a line that thin is hard to see.
  it('draws no hover or open border in the brand fill color', () => {
    expect(
      rules.filter(
        ({ selector, values }) =>
          /:hover|:focus|aria-expanded/.test(selector) &&
          values['border-color'] === 'var(--primary-color)',
      ),
    ).toEqual([]);
  });

  it('lifts on hover by the shared distance', () => {
    const lifts = rules.filter(
      ({ selector, values }) => /:hover/.test(selector) && /^translateY\(/.test(values.transform),
    );

    expect(lifts.length).toBeGreaterThan(0);
    expect(lifts.filter(({ values }) => values.transform !== 'translateY(var(--lift))')).toEqual(
      [],
    );
  });

  it('fades every disabled control by the same amount', () => {
    const disabled = rules.filter(
      ({ selector, values }) =>
        /disabled/.test(selector) && !/:not\([^)]*disabled/.test(selector) && 'opacity' in values,
    );

    expect(disabled.map(({ fileName }) => fileName)).toEqual(
      expect.arrayContaining(['I9kChatComposer.vue', 'I9kCodeInput.vue']),
    );
    expect(disabled.filter(({ values }) => Number(values.opacity) !== 0.5)).toEqual([]);
  });

  it.each([
    ['I9kThemeSwitcher', '.i9k-theme-switcher:focus-visible'],
    ['I9kLanguageSwitcher', '.i9k-language-switcher:focus-visible'],
    ['I9kChatComposer', '.i9k-chat-composer__send:focus-visible'],
    ['I9kLevelMeter', '.i9k-level-meter[tabindex]:focus-visible'],
  ])('gives %s the focus ring of a button', (component, selector) => {
    expect(valueOf(component, selector, 'outline')).toBe('3px solid var(--focus-color)');
  });

  it('changes the fill of chat controls on hover instead of fading their text', () => {
    const send = '.i9k-chat-composer__send:not(:disabled):hover';
    const bubble = '__body:hover';

    expect(valueOf('I9kChatComposer', send, 'background')).toBe('var(--primary-hover-color)');
    expect(valueOf('I9kChatComposer', send, 'opacity')).toBeUndefined();
    expect(
      valueOf(
        'I9kChatBubble',
        `--user.i9k-chat-bubble--editable .i9k-chat-bubble${bubble}`,
        'background',
      ),
    ).toBe('var(--primary-hover-color)');
    // A bot bubble is a light surface with dark text, so the green would hide its words.
    expect(
      valueOf(
        'I9kChatBubble',
        `--bot.i9k-chat-bubble--editable .i9k-chat-bubble${bubble}`,
        'background',
      ),
    ).toBe('var(--surface-hover-color)');
    expect(valueOf('I9kChatBubble', bubble, 'opacity')).toBeUndefined();
  });

  // The reset must come after every spacing it cancels: :where() adds no specificity.
  it.each([
    ['I9kBadge', '.i9k-badge'],
    ['I9kLinkCard', '.i9k-link-card__badge'],
    ['I9kNavMenu', '.nav-menu__link'],
  ])('keeps Arabic letters joined in %s', (component, block) => {
    const spaced = rules.filter(
      ({ fileName, values }) => fileName === `${component}.vue` && 'letter-spacing' in values,
    );

    expect(spaced.at(-1)).toMatchObject({
      selector: `${block}:where(:lang(ar), .i9k-arabic *)`,
      values: { 'letter-spacing': '0' },
    });
  });
});
