import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vue from '@vitejs/plugin-vue';
import postcss, { type AtRule, type Root, type Rule } from 'postcss';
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

function findRule(stylesheet: Root, property: string, value: string, selectorPart: string) {
  let match: Rule | undefined;

  stylesheet.walkRules((rule) => {
    if (rule.selector.includes(selectorPart) && hasDeclaration(rule, property, value)) {
      match = rule;
    }
  });

  return match;
}

function declarations(rule: Rule | undefined) {
  const values = new Map<string, string>();

  rule?.walkDecls((decl) => {
    values.set(decl.prop, decl.value);
  });

  return values;
}

function isMediaRule(rule: Rule, query: string) {
  const parent = rule.parent;

  return parent?.type === 'atrule' && (parent as AtRule).params.includes(query);
}

type Rgba = [number, number, number, number];

const tokenSource = readFileSync(resolve('src/styles/tokens.css'), 'utf8');

function tokenValue(name: string) {
  const match = tokenSource.match(new RegExp(`${name}:\\s*([^;]+);`));

  if (!match) throw new Error(`tokens.css defines no ${name}`);
  return match[1].trim();
}

function parseHsl(value: string): Rgba {
  const match = value.match(/^hsl\(([\d.]+) ([\d.]+)% ([\d.]+)%(?: \/ ([\d.]+))?\)$/);

  if (!match) throw new Error(`Cannot parse ${value}`);
  const [hue, saturation, lightness] = [
    Number(match[1]),
    Number(match[2]) / 100,
    Number(match[3]) / 100,
  ];
  const chroma = saturation * Math.min(lightness, 1 - lightness);
  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12;
    return 255 * (lightness - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };

  return [channel(0), channel(8), channel(4), match[4] === undefined ? 1 : Number(match[4])];
}

// Resolves a custom property value the way the browser does on the element
// that declares `scope`: a var() reads that element's own declarations first.
function resolveColor(value: string, scope: Map<string, string>, brand: Rgba): Rgba {
  const variable = value.match(/^var\((--[\w-]+)\)$/);

  if (variable) {
    const name = variable[1];
    if (name === '--i9k-section-bg') return brand;
    const declared = scope.get(name);
    return declared ? resolveColor(declared, scope, brand) : parseHsl(tokenValue(name));
  }

  const mix = value.match(/^color-mix\(in srgb,\s*(.+?)\s+([\d.]+)%,\s*(.+)\)$/);

  if (mix) {
    const first = resolveColor(mix[1], scope, brand);
    const share = Number(mix[2]) / 100;
    if (mix[3] === 'transparent') return [first[0], first[1], first[2], first[3] * share];
    const second = resolveColor(mix[3], scope, brand);
    return [0, 1, 2, 3].map((index) => first[index] * share + second[index] * (1 - share)) as Rgba;
  }

  return parseHsl(value);
}

function over(top: Rgba, bottom: Rgba): Rgba {
  return [0, 1, 2]
    .map((index) => top[index] * top[3] + bottom[index] * (1 - top[3]))
    .concat(1) as Rgba;
}

function contrast(first: Rgba, second: Rgba) {
  const luminance = ([red, green, blue]: Rgba) =>
    [red, green, blue]
      .map((channel) => channel / 255)
      .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
      .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
  const [lighter, darker] = [luminance(first), luminance(second)].sort((a, b) => b - a);

  return (lighter + 0.05) / (darker + 0.05);
}

function isReducedMotionRule(rule: Rule) {
  const parent = rule.parent;

  return (
    parent?.type === 'atrule' &&
    (parent as AtRule).name === 'media' &&
    (parent as AtRule).params.includes('prefers-reduced-motion')
  );
}

describe('scoped existing component compiled styles', () => {
  // fonts.css cannot do this: its layer comes before the components', so their rules win.
  it('gives Arabic page titles room for their marks and keeps their letters joined', async () => {
    const stylesheet = await buildComponentStylesheet('I9kPageHeader');
    const arabic = findRule(stylesheet, 'letter-spacing', '0', '.page-header-title');
    const latin = findRule(stylesheet, 'letter-spacing', '-.045em', '.page-header-title');

    expect(arabic?.selector).toContain(':lang(ar)');
    expect(arabic?.selector).toContain('.i9k-arabic *');
    expect(declarations(arabic).get('line-height')).toBe('1.2');
    // :where() adds nothing to the specificity, so the later rule is the one that applies.
    expect(stylesheet.index(arabic!)).toBeGreaterThan(stylesheet.index(latin!));
  });

  it('sets Arabic section eyebrows in the Arabic font and keeps their letters joined', async () => {
    const stylesheet = await buildComponentStylesheet('I9kSectionHeading');
    const arabic = findRule(stylesheet, 'letter-spacing', '0', '.section-heading-eyebrow');
    const latin = findRule(stylesheet, 'letter-spacing', '.08em', '.section-heading-eyebrow');

    expect(arabic?.selector).toContain(':lang(ar)');
    expect(arabic?.selector).toContain('.i9k-arabic *');
    expect(declarations(arabic).get('font-family')).toBe('var(--font-arabic-sans)');
    // The primary section remaps this token, so the label stays readable on the green.
    expect(declarations(latin).get('color')).toBe('var(--text-color-light)');
    // :where() adds nothing to the specificity, so the later rule is the one that applies.
    expect(stylesheet.index(arabic!)).toBeGreaterThan(stylesheet.index(latin!));
  });

  it('makes the current SideNav link heavier than the others, which base.css sets in bold', async () => {
    const stylesheet = await buildComponentStylesheet('I9kSideNav');
    const weights = new Map<string, number>();

    stylesheet.walkRules((rule) => {
      const weight = declarations(rule).get('font-weight');
      if (weight) weights.set(rule.selector.replace(/\[data-v-[^\]]+\]/g, ''), Number(weight));
    });

    expect(weights.get('.i9k-side-nav__link[aria-current=page]')).toBeGreaterThan(
      weights.get('.i9k-side-nav__link')!,
    );
  });

  // Forced colors drops the text color and draws transparent borders, so every link looks alike.
  it('marks only the current SideNav link in forced colors', async () => {
    const stylesheet = await buildComponentStylesheet('I9kSideNav');
    const outlines = new Map<string, string | undefined>();

    stylesheet.walkRules((rule) => {
      if (!isMediaRule(rule, 'forced-colors')) return;
      outlines.set(
        rule.selector.replace(/\[data-v-[^\]]+\]/g, ''),
        declarations(rule).get('outline')?.toLowerCase(),
      );
    });

    expect(Object.fromEntries(outlines)).toEqual({
      '.i9k-side-nav__link[aria-current=page]:not(:focus-visible)': '2px solid canvastext',
    });
  });

  it('disables the ProfileCard scoped transition for reduced motion', async () => {
    const stylesheet = await buildComponentStylesheet('I9kProfileCard');
    let reducedMotionRule: Rule | undefined;

    stylesheet.walkRules((rule) => {
      if (
        isReducedMotionRule(rule) &&
        rule.selector.includes('.i9k-profile-card') &&
        hasDeclaration(rule, 'transition', 'none')
      ) {
        reducedMotionRule = rule;
      }
    });

    expect(reducedMotionRule?.selector).toMatch(/^\.i9k-profile-card\[data-v-[^\]]+\]$/);
  });

  it('keeps the LinkCard RTL arrow scoped without overruling reduced motion', async () => {
    const stylesheet = await buildComponentStylesheet('I9kLinkCard');
    const orderedRules: Rule[] = [];
    let reducedMotionRule: Rule | undefined;

    stylesheet.walkRules((rule) => {
      orderedRules.push(rule);
      if (
        isReducedMotionRule(rule) &&
        rule.selector.includes('.link-card-arrow') &&
        hasDeclaration(rule, 'transform', 'none')
      ) {
        reducedMotionRule = rule;
      }
    });

    const rtlRule = findRule(
      stylesheet,
      'transform',
      'translate(-1px,-1px)scaleX(-1)',
      '[dir=rtl]',
    );
    const rtlSelector = rtlRule?.selector;
    const reducedArrowSelector = reducedMotionRule?.selector
      .split(',')
      .find((selector) => selector.includes('.link-card-arrow'));
    const restMirrorRule = orderedRules.find(
      (rule) =>
        !isReducedMotionRule(rule) &&
        rule.selector.includes('[dir=rtl]') &&
        !rule.selector.includes(':hover') &&
        hasDeclaration(rule, 'transform', 'scaleX(-1)'),
    );
    const reducedMirrorRule = orderedRules.find(
      (rule) =>
        isReducedMotionRule(rule) &&
        rule.selector.includes('[dir=rtl]') &&
        hasDeclaration(rule, 'transform', 'scaleX(-1)'),
    );

    expect(rtlSelector).toMatch(
      /\.link-card:hover \.link-card-arrow\[data-v-[^\]]+\]:where\(\[dir=rtl\] \*\)$/,
    );
    expect(reducedArrowSelector).toBe(rtlSelector?.replace(':where([dir=rtl] *)', ''));
    expect(orderedRules.indexOf(reducedMotionRule!)).toBeGreaterThan(
      orderedRules.indexOf(rtlRule!),
    );

    // The glyph is mirrored with scaleX, so reduced motion must drop the hover nudge
    // without also un-mirroring the arrow.
    expect(restMirrorRule?.selector).toMatch(
      /^\.link-card-arrow\[data-v-[^\]]+\]:where\(\[dir=rtl\] \*\)$/,
    );
    expect(reducedMirrorRule?.selector).toBe(rtlSelector);
    expect(orderedRules.indexOf(reducedMirrorRule!)).toBeGreaterThan(
      orderedRules.indexOf(reducedMotionRule!),
    );
  });

  it('retains TimelineCard scope attributes on RTL and dark ancestor-state selectors', async () => {
    const stylesheet = await buildComponentStylesheet('I9kTimelineCard');
    const rtlRailRule = findRule(stylesheet, 'transform', 'translate(5px)', '[dir=rtl]');
    const rtlTimeRule = findRule(stylesheet, 'transform-origin', '100%', '[dir=rtl]');
    const darkRailStartRule = findRule(
      stylesheet,
      'border-color',
      'var(--white-color-alpha-20)',
      '.dark',
    );
    const darkRailEndRule = findRule(
      stylesheet,
      'background-color',
      'var(--white-color-alpha-20)',
      '.dark',
    );

    expect(rtlRailRule?.selector).toMatch(
      /^\.i9k-timeline-card__rail\[data-v-[^\]]+\]:where\(\[dir=rtl\] \*\)$/,
    );
    expect(rtlTimeRule?.selector).toMatch(
      /^\.i9k-timeline-card__time\[data-v-[^\]]+\]:where\(\[dir=rtl\] \*\)$/,
    );
    expect(darkRailStartRule?.selector).toMatch(
      /^\.i9k-timeline-card__rail\[data-v-[^\]]+\]:where\(\.dark \*\):before$/,
    );
    expect(darkRailEndRule?.selector).toMatch(
      /^\.i9k-timeline-card__rail\[data-v-[^\]]+\]:where\(\.dark \*\):after$/,
    );
  });

  it('renders the TimelineCard slotted thumbnail image as a block', async () => {
    const stylesheet = await buildComponentStylesheet('I9kTimelineCard');
    const thumbnailRule = findRule(
      stylesheet,
      'object-fit',
      'cover',
      '.i9k-timeline-card__thumbnail img',
    );

    expect(thumbnailRule?.selector).toMatch(
      /^\.i9k-timeline-card__thumbnail img\[data-v-[^\]]+-s\]$/,
    );
    expect(thumbnailRule && hasDeclaration(thumbnailRule, 'display', 'block')).toBe(true);
  });

  it('sets the TimelineCard date in the quiet text color of each theme', async () => {
    const stylesheet = await buildComponentStylesheet('I9kTimelineCard');
    const date = findRule(stylesheet, 'text-align', 'end', '.i9k-timeline-card__time');

    // Not --dark-gray-color, which is one gray for both themes and too faint in each.
    expect(declarations(date).get('color')).toBe('var(--text-color-light)');
  });

  it('limits the TimelineCard stretched title link to linked cards', async () => {
    const stylesheet = await buildComponentStylesheet('I9kTimelineCard');
    const stretchedLinkRule = findRule(stylesheet, 'inset', '0', '.i9k-timeline-card__title');

    expect(stretchedLinkRule?.selector).toMatch(
      /^\.i9k-timeline-card__card--linked \.i9k-timeline-card__title a\[data-v-[^\]]+-s\]:after$/,
    );
  });

  it('preserves the TimelineCard legacy radius at the default size', async () => {
    const stylesheet = await buildComponentStylesheet('I9kTimelineCard');
    const cardRule = findRule(stylesheet, 'border-radius', '15px', '.i9k-timeline-card__card');

    expect(cardRule?.selector).toMatch(/^\.i9k-timeline-card__card\[data-v-[^\]]+\]$/);
  });

  it('bleeds the full-width primary I9kSection with a border-image outset, not a 100vw box', async () => {
    const stylesheet = await buildComponentStylesheet('I9kSection');
    let bandRule: Rule | undefined;
    const viewportSizedBoxes: string[] = [];

    stylesheet.walkDecls((decl) => {
      if (decl.prop === 'border-image-outset' && decl.value.includes('100vw')) {
        bandRule = decl.parent as Rule;
      }
      if (/^(width|min-width|margin|margin-inline|margin-left|margin-right)$/.test(decl.prop)) {
        if (decl.value.includes('vw')) viewportSizedBoxes.push(`${decl.prop}: ${decl.value}`);
      }
    });
    const bandValue = (prop: string) =>
      bandRule?.nodes.find((node) => node.type === 'decl' && node.prop === prop)?.toString() ?? '';

    // Border-image outset is ink overflow: the band reaches the viewport edges
    // without widening the page, so no horizontal scrollbar appears.
    expect(bandRule?.selector).toContain('.i9k-section--primary');
    expect(bandRule?.selector).toContain('.i9k-section--full-width');
    expect(bandValue('border-image-source')).toContain('var(--i9k-section-bg)');
    // Without `fill` the image paints only the (zero-width) border, not the band.
    expect(bandValue('border-image-slice')).toContain('fill');
    // A second, background layer under the column would antialias a fractional
    // edge differently from the bleed and show a hairline where they meet.
    expect(bandValue('background-color')).toMatch(/:(transparent|#0000)$/);
    expect(viewportSizedBoxes).toEqual([]);
  });

  it('re-themes the primary I9kSection content, not its root, so the band stays green', async () => {
    const stylesheet = await buildComponentStylesheet('I9kSection');
    const rootRule = findRule(
      stylesheet,
      '--i9k-section-bg',
      'var(--primary-color)',
      '.i9k-section--primary',
    );
    const contentRule = findRule(
      stylesheet,
      '--focus-color',
      'var(--white-color)',
      '.i9k-section--primary',
    );

    // The root resolves the brand green before anything is remapped; remapping
    // --primary-color there would turn its own background white.
    expect(rootRule?.selector).toMatch(/^\.i9k-section--primary\[data-v-[^\]]+\]$/);
    expect(
      rootRule?.nodes.some((node) => node.type === 'decl' && node.prop === '--primary-color'),
    ).toBe(false);

    // Its header and body invert the tokens nested buttons, links and focus rings read.
    expect(contentRule?.selector).toContain('.i9k-section__header');
    expect(contentRule?.selector).toContain('.i9k-section__body');
    expect(
      contentRule && hasDeclaration(contentRule, '--primary-color', 'var(--white-color)'),
    ).toBe(true);
    expect(
      contentRule && hasDeclaration(contentRule, '--on-primary-color', 'var(--i9k-section-bg)'),
    ).toBe(true);
    expect(
      contentRule && hasDeclaration(contentRule, '--theme-text-color', 'var(--white-color)'),
    ).toBe(true);
  });

  it('keeps the text on every primary I9kSection surface at WCAG AA contrast', async () => {
    const stylesheet = await buildComponentStylesheet('I9kSection');
    const scope = declarations(
      findRule(stylesheet, '--focus-color', 'var(--white-color)', '.i9k-section--primary'),
    );
    const brand = parseHsl(tokenValue('--primary-color'));
    // [foreground, surface under it (none = the bare green), minimum ratio]
    const pairs: [string, string | null, number][] = [
      ['--text-color-light', null, 4.5],
      ['--text-color-light', '--surface-color', 4.5],
      ['--text-color-light', '--surface-raised-color', 4.5],
      ['--text-color-light', '--selected-bg-color', 4.5],
      ['--theme-text-color', '--surface-hover-color', 4.5],
      ['--theme-text-color', '--surface-sunken-color', 4.5],
      ['--theme-text-color', '--selected-hover-bg-color', 4.5],
      ['--theme-text-color', '--selected-pressed-bg-color', 4.5],
      ['--accent-text-color', null, 4.5],
      // On nested panels, only for headings: large bold text needs 3:1.
      ['--accent-text-color', '--surface-color', 3],
      ['--accent-text-color', '--surface-raised-color', 3],
      ['--accent-text-color', '--surface-hover-color', 3],
      ['--accent-text-color', '--surface-sunken-color', 3],
      ['--on-primary-color', '--primary-color', 4.5],
      ['--on-primary-color', '--primary-hover-color', 4.5],
      ['--on-primary-color', '--primary-pressed-color', 4.5],
      // Non-text UI: focus rings and control borders need 3:1.
      ['--focus-color', null, 3],
      ['--control-border-color', null, 3],
    ];
    const failures = pairs.flatMap(([foreground, surface, minimum]) => {
      const background = surface
        ? over(resolveColor(`var(${surface})`, scope, brand), brand)
        : brand;
      const ratio = contrast(
        over(resolveColor(`var(${foreground})`, scope, brand), background),
        background,
      );
      return ratio >= minimum
        ? []
        : [`${foreground} on ${surface ?? 'the green'}: ${ratio.toFixed(2)}:1`];
    });

    expect(failures).toEqual([]);
  });

  // The section turns --text-color white but not the page background, so a
  // tooltip there takes the section's green, where white text passes AA (the
  // test above checks white-on-green surfaces).
  it('gives an I9kTooltip inside a primary I9kSection the green, not the page background', async () => {
    const stylesheet = await buildComponentStylesheet('I9kTooltip');
    const rule = findRule(
      stylesheet,
      '--i9k-tooltip-bg',
      'var(--i9k-section-bg)',
      '.i9k-section--primary',
    );

    expect(rule).toBeDefined();
    expect(
      findRule(stylesheet, 'background', 'var(--i9k-tooltip-bg)', '.i9k-tooltip__bubble'),
    ).toBeDefined();
  });

  it('gives native controls on a primary I9kSection a dark color scheme', async () => {
    const stylesheet = await buildComponentStylesheet('I9kSection');
    const rootRule = findRule(
      stylesheet,
      '--i9k-section-bg',
      'var(--primary-color)',
      '.i9k-section--primary',
    );

    // In the light theme the green is still a dark surface: without this, a
    // select's option list draws the white option text on a light popup.
    expect(declarations(rootRule).get('color-scheme')).toBe('dark');
  });

  it('keeps the primary I9kSection delineated in forced colors', async () => {
    const stylesheet = await buildComponentStylesheet('I9kSection');
    const forcedRules: Rule[] = [];

    stylesheet.walkRules((rule) => {
      if (isMediaRule(rule, 'forced-colors')) forcedRules.push(rule);
    });
    const contained = forcedRules.find(
      (rule) =>
        rule.selector.includes('.i9k-section--primary') &&
        !rule.selector.includes('.i9k-section--full-width'),
    );
    const band = forcedRules.find((rule) => rule.selector.includes('.i9k-section--full-width'));

    // Forced colors drops the background fill but not the border-image, so the
    // contained section needs a system-colored edge and the band must drop its
    // green instead of leaving it behind system-colored text.
    expect(declarations(contained).get('border')?.toLowerCase()).toContain('canvastext');
    expect(declarations(band).get('border-image-source')).toBe('none');
  });

  it('bleeds I9kBand with a border-image outset and no box of its own', async () => {
    const stylesheet = await buildComponentStylesheet('I9kBand');
    const band = declarations(
      findRule(stylesheet, 'padding-block', 'var(--i9k-band-padding)', '.i9k-band'),
    );
    const boxes: string[] = [];

    stylesheet.walkDecls((decl) => {
      if (
        /^((min-|max-)?(width|inline-size)|background|background-color)$/.test(decl.prop) ||
        /^(margin|padding(?!-block$))/.test(decl.prop)
      ) {
        boxes.push(`${decl.prop}: ${decl.value}`);
      }
    });

    expect(band.get('border-image-source')).toContain('var(--i9k-band-bg)');
    expect(band.get('border-image-slice')).toBe('0 fill');
    expect(band.get('border-image-outset')).toBe('0 100vw');
    expect(band.get('--i9k-band-padding')).toBe('var(--spacing-18)');
    expect(band.get('padding-block')).toBe('var(--i9k-band-padding)');
    // No fill under the column (a hairline where it meets the bleed), no vw box
    // (a horizontal scrollbar), no margin (two bands in a row must meet), no
    // inline padding or size (the content must keep the column's edge).
    expect(boxes).toEqual([]);
  });

  it('keeps the focus ring off the green of the I9kPixelPanel bar, and its box drawn in forced colors', async () => {
    const stylesheet = await buildComponentStylesheet('I9kPixelPanel');
    const bar = findRule(
      stylesheet,
      '--focus-color',
      'var(--on-primary-color)',
      '.i9k-pixel-panel__bar',
    );
    const forced: Rule[] = [];

    stylesheet.walkRules((rule) => {
      if (isMediaRule(rule, 'forced-colors')) forced.push(rule);
    });

    expect(bar?.selector).toContain('.i9k-pixel-panel--primary');
    expect(forced).toHaveLength(1);
    expect(hasDeclaration(forced[0], 'border', '1px solid')).toBe(true);
  });

  it('drops the I9kBand fill in forced colors', async () => {
    const stylesheet = await buildComponentStylesheet('I9kBand');
    const forced: Rule[] = [];

    stylesheet.walkRules((rule) => {
      if (isMediaRule(rule, 'forced-colors') && rule.selector.includes('.i9k-band'))
        forced.push(rule);
    });

    expect(forced).toHaveLength(1);
    expect(hasDeclaration(forced[0], 'border-image-source', 'none')).toBe(true);
  });

  it.each(['light', 'dark'] as const)(
    'keeps the I9kBand fill apart from the page, and text on it at WCAG AA, in the %s theme',
    async (theme) => {
      const stylesheet = await buildComponentStylesheet('I9kBand');
      // Read from the component, so the pairs check the color the band paints.
      const fills = { light: '', dark: '' };
      stylesheet.walkDecls('--i9k-band-bg', (decl) => {
        const selector = (decl.parent as Rule).selector;
        fills[selector.includes('.dark') ? 'dark' : 'light'] = decl.value;
      });

      const block = tokenSource.slice(tokenSource.indexOf(`html.${theme} {`));
      const scope = new Map(
        [...block.slice(0, block.indexOf('}')).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(
          ([, name, value]) => [name, value.trim()],
        ),
      );
      const page = parseHsl(scope.get('--theme-bg-color') ?? '');
      // The third argument is the I9kSection green, which the band never reads.
      const token = (name: string) => resolveColor(`var(${name})`, scope, page);
      const fill = over(resolveColor(fills[theme], scope, page), page);
      // The band has to show: a 1.04:1 step on the page was too faint in a browser.
      expect(contrast(fill, page)).toBeGreaterThan(1.05);
      const pairs: [string, number][] = [
        ['--text-color', 4.5],
        ['--text-color-light', 4.5],
        ['--primary-text-color', 4.5],
        ['--error-color', 4.5],
        ['--warning-color', 4.5],
        ['--success-color', 4.5],
        // Only page and section titles use it, which are large bold text.
        ['--accent-text-color', 3],
        // Non-text UI: control borders and focus rings need 3:1.
        ['--control-border-color', 3],
        ['--focus-color', 3],
      ];
      const failures = pairs.flatMap(([name, minimum]) => {
        const ratio = contrast(token(name), fill);
        return ratio >= minimum ? [] : [`${name}: ${ratio.toFixed(2)}:1`];
      });

      expect(failures).toEqual([]);
    },
  );

  it('stops the I9kGlow drift for reduced motion', async () => {
    const stylesheet = await buildComponentStylesheet('I9kGlow');
    let animatedRule: Rule | undefined;
    let reducedMotionRule: Rule | undefined;

    stylesheet.walkRules((rule) => {
      if (!rule.selector.includes('.i9k-glow__light')) return;
      const animation = declarations(rule).get('animation');
      if (isReducedMotionRule(rule) && animation === 'none') reducedMotionRule = rule;
      else if (!isReducedMotionRule(rule) && animation) animatedRule = rule;
    });

    expect(animatedRule).toBeDefined();
    expect(reducedMotionRule?.selector).toMatch(/^\.i9k-glow__light\[data-v-[^\]]+\]$/);
  });

  it('places I9kGlow with logical properties only, so start and end mirror in RTL', async () => {
    const stylesheet = await buildComponentStylesheet('I9kGlow');
    const physical: string[] = [];

    stylesheet.walkDecls((decl) => {
      if (/^(left|right|(margin|padding|inset)-(left|right))$/.test(decl.prop)) {
        physical.push(`${(decl.parent as Rule).selector} { ${decl.prop} }`);
      }
    });
    const endRule = findRule(
      stylesheet,
      'inset-inline-end',
      'calc(var(--i9k-glow-size) / -2)',
      '.i9k-glow--end',
    );

    expect(physical).toEqual([]);
    expect(endRule).toBeDefined();
  });

  it("keeps the heading's font on an accent phrase, upright in every language", async () => {
    const stylesheet = await buildComponentStylesheet('I9kAccentText');
    const accentRule = findRule(
      stylesheet,
      'color',
      'var(--accent-text-color)',
      '.i9k-accent-text',
    );

    expect(declarations(accentRule).get('font-family')).toBe('inherit');
    expect(declarations(accentRule).get('font-style')).toBe('normal');
  });
});
