import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import postcss, { type AtRule, type Rule } from 'postcss';
import { describe, expect, it } from 'vitest';
import { parse } from 'vue/compiler-sfc';

const directory = resolve('src/components');
const MOVEMENTS = ['transform', 'translate', 'scale', 'rotate'];
/** Where an element rests: in place, or in place and mirrored, as an arrow is in Arabic. */
const AT_REST = ['none', 'scaleX(-1)'];
const REDUCED = '(prefers-reduced-motion: reduce)';
/** A rule in this block never applies to a visitor who asked for less motion. */
const FULL_MOTION = '(prefers-reduced-motion: no-preference)';

function mediaQuery(rule: Rule) {
  return rule.parent?.type === 'atrule' ? (rule.parent as AtRule).params : '';
}

/** Every selector that moves its element while hovered, focused or pressed, in source order. */
function movementsOf(fileName: string) {
  const { descriptor } = parse(readFileSync(resolve(directory, fileName), 'utf8'));
  const moved = new Map<string, boolean>();

  for (const style of descriptor.styles) {
    postcss.parse(style.content).walkRules((rule) => {
      const values = rule.nodes.flatMap((node) =>
        node.type === 'decl' && MOVEMENTS.includes(node.prop) ? [node.value] : [],
      );
      if (values.length === 0) return;
      const rests = values.every((value) => AT_REST.includes(value));

      for (const selector of rule.selectors.map((text) => text.replace(/\s+/g, ' '))) {
        if (!/:hover|:focus|:active/.test(selector)) continue;
        if (mediaQuery(rule) === REDUCED) {
          if (rests && moved.has(selector)) moved.set(selector, true);
        } else if (!rests) {
          moved.set(selector, false);
        }
      }
    });
  }

  return [...moved].map(([selector, isStopped]) => ({ fileName, selector, isStopped }));
}

/** Every selector that animates or transitions, and whether the reduced-motion block stops it. */
function motionsOf(fileName: string) {
  const { descriptor } = parse(readFileSync(resolve(directory, fileName), 'utf8'));
  const motions = new Map<string, boolean>();

  for (const style of descriptor.styles) {
    postcss.parse(style.content).walkRules((rule) => {
      if (mediaQuery(rule) === FULL_MOTION) return;
      for (const node of rule.nodes) {
        if (node.type !== 'decl' || !['animation', 'transition'].includes(node.prop)) continue;
        for (const selector of rule.selectors.map((text) => text.replace(/\s+/g, ' '))) {
          const motion = `${node.prop} ${selector}`;
          if (mediaQuery(rule) !== REDUCED) motions.set(motion, node.value === 'none');
          else if (node.value === 'none' && motions.has(motion)) motions.set(motion, true);
        }
      }
    });
  }

  return [...motions].map(([motion, isStopped]) => ({ fileName, motion, isStopped }));
}

describe('reduced motion', () => {
  it('stops every animation and transition with the selector that starts it', () => {
    const motions = readdirSync(directory)
      .filter((fileName) => fileName.endsWith('.vue'))
      .flatMap(motionsOf);

    expect(motions.length).toBeGreaterThan(0);
    expect(motions.filter(({ isStopped }) => !isStopped)).toEqual([]);
  });

  // The same selector, later in the file: a shorter one loses to the rule it means to cancel.
  it('cancels every movement on hover, focus and press with the selector that starts it', () => {
    const movements = readdirSync(directory)
      .filter((fileName) => fileName.endsWith('.vue'))
      .flatMap(movementsOf);

    expect(movements.map(({ fileName }) => fileName)).toEqual(
      expect.arrayContaining(['I9kButton.vue', 'I9kRadioGroup.vue', 'I9kSocialLinks.vue']),
    );
    expect(movements.filter(({ isStopped }) => !isStopped)).toEqual([]);
  });
});
