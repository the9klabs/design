import type { I9kPixelIconName } from './icons';

export type I9kBadgeVariant = 'solid' | 'outline' | 'tag';

export type I9kComponentSize = 'sm' | 'md' | 'lg';

/**
 * Where I9kGlow sits. Logical like I9kNinoLook: `start` and `end` follow the
 * reading direction, so the glow mirrors in Arabic.
 */
export type I9kGlowPosition = 'top' | 'top-start' | 'top-end' | 'start' | 'end' | 'center';

export type I9kGridColumns = 1 | 2 | 3 | 'auto';

export type I9kIconButtonVariant = 'secondary' | 'primary' | 'ghost';

export type I9kPanelVariant = 'default' | 'feature' | 'flat';

export type I9kSectionVariant = 'default' | 'primary';

export type I9kTextVariant = 'body' | 'lede';

export type I9kToastVariant = 'info' | 'success' | 'warning' | 'error';

export type I9kTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

/** A pixel accent's colour: the accent for a level or an achievement, primary for progress. */
export type I9kPixelMeterTone = 'accent' | 'primary';

/** A pixel panel's colour: gray, or the primary green for the one to act on. */
export type I9kPixelPanelTone = 'neutral' | 'primary';

/** A pixel icon's colour: the accent orange, the primary green, or gray. */
export type I9kPixelIconTone = 'accent' | 'primary' | 'neutral';

/**
 * Nino's expressions. Exported as a runtime array as well as a type so a
 * consumer can iterate the set (a picker, a story, a test) without keeping a
 * second copy that can drift from this one.
 */
export const I9K_NINO_EXPRESSIONS = [
  'idle',
  'happy',
  'thinking',
  'worried',
  'surprised',
  'eyes-closed',
  'hiding',
  'dizzy',
] as const;

export type I9kNinoExpression = (typeof I9K_NINO_EXPRESSIONS)[number];

/**
 * Logical, not left/right: `start` and `end` follow the reading direction, so
 * a glance toward a field lands on the same side of the form in Arabic as in
 * English.
 */
export type I9kNinoLook = 'center' | 'up' | 'down' | 'start' | 'end';

/**
 * The shared size scale plus `auto`, which drops the component's own CSS sizing
 * so a host `<svg>` can place Nino with x/y/width/height instead. Spelled out
 * rather than composed from I9kComponentSize so the showcase's prop extractor
 * and its value guard can both read the full set of literals.
 */
export type I9kNinoSize = 'sm' | 'md' | 'lg' | 'auto';

/** What I9kNinoSky shows: the plain night sky, a season of it, or Ramadan. */
export type I9kNinoSkyTheme = 'night' | 'winter' | 'spring' | 'summer' | 'autumn' | 'ramadan';

/**
 * Nino's one-shot actions, played through the exposed `play()`. A runtime
 * array for the same reason as I9K_NINO_EXPRESSIONS.
 */
export const I9K_NINO_ACTIONS = ['wave', 'jump', 'nod', 'shake', 'dizzy'] as const;

export type I9kNinoAction = (typeof I9K_NINO_ACTIONS)[number];

/** How a `play()` call ended: `completed` is false when another action or an unmount cut it off. */
export interface I9kNinoActionResult {
  action: I9kNinoAction;
  completed: boolean;
}

/** What a template ref to I9kNino exposes. */
export interface I9kNinoExposed {
  play: (action: I9kNinoAction) => Promise<I9kNinoActionResult>;
}

/** One destination in an I9kFooter column. */
export interface I9kFooterLink {
  id: string;
  label: string;
  /**
   * Site-relative (`/talks`) hrefs go through the footer's `linkComponent`;
   * anything else (`https:`, `mailto:`, protocol-relative `//host`) always
   * renders a plain anchor.
   */
  href: string;
  /** Opens in a new tab and shows a direction-aware arrow. */
  external?: boolean;
  /** Emphasised, for the one destination a column should lead with. */
  featured?: boolean;
  /** Decorative prefix such as an emoji; hidden from assistive technology. */
  emoji?: string;
}

/** A titled group of links in I9kFooter. */
export interface I9kFooterColumn {
  id: string;
  title: string;
  links: I9kFooterLink[];
}

/**
 * `card` is the bordered surface; `flush` drops the border and background for
 * a list of disclosures inside a panel or sidebar, where a card per item
 * would box the list in twice.
 */
export type I9kCollapsibleVariant = 'card' | 'flush';

/** One step of an I9kBreadcrumb trail. The last item is the current page. */
export interface I9kBreadcrumbItem {
  id: string;
  label: string;
  /** Rendered as a link on every item but the last. */
  href?: string;
}

/** One tab of an I9kTabs tablist. */
export interface I9kTabItem {
  /** Identifies the tab in `v-model` and names the slot that holds its panel content. */
  value: string;
  /** The tab's visible text and accessible name. */
  label: string;
  /** Skipped by the arrow keys and cannot be selected. */
  disabled?: boolean;
}

/** One entry of I9kSideNav. The same shape as I9kNavigation's links, plus the page being shown. */
export interface I9kSideNavLink {
  id: string;
  label: string;
  href: string;
  icon?: I9kPixelIconName;
  /** The section the reader is in: rendered with aria-current="page". */
  current?: boolean;
}

/** Subpages under one name. It opens in place and is not itself a link. */
export interface I9kSideNavGroup {
  id: string;
  label: string;
  icon?: I9kPixelIconName;
  children: I9kSideNavLink[];
}

/** One action in an I9kMenu; `id` is what `select` reports. */
export interface I9kMenuItem {
  id: string;
  label: string;
}

/** How big I9kNinoMaze's maze is and how many bugs patrol it. */
export type I9kNinoMazeDifficulty = 'easy' | 'normal' | 'hard';

/** What I9kNinoMaze's `won` and `caught` events carry. */
export interface I9kNinoMazeResult {
  seed: number;
  moves: number;
  caught: number;
}

/**
 * Every string I9kNinoMaze shows or announces. The counted messages are functions so a consumer
 * can hand them to its own i18n (`moved: ({ moves }) => t('maze.moved', { moves })`).
 */
export interface I9kNinoMazeLabels {
  /** The board's accessible name; it carries the instructions. */
  board: string;
  /** The SVG's title. */
  mazeDescription: string;
  ninoName: string;
  newMaze: string;
  playAgain: string;
  /** A toggle's constant name; whether sound is off is its aria-pressed state. */
  mute: string;
  up: string;
  down: string;
  left: string;
  right: string;
  start: string;
  blocked: string;
  loading: string;
  moved: (count: { moves: number }) => string;
  caught: (count: { caught: number }) => string;
  won: (count: { moves: number }) => string;
  mazeCode: (code: { code: string }) => string;
  moveCount: (count: { moves: number }) => string;
}
