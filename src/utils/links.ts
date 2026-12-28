/** What a `linkComponent` prop takes: RouterLink, NuxtLink, or the name of a registered one. */
type LinkComponent = string | object | null;

/** A scheme (`https:`, `mailto:`) or a protocol-relative `//host`: no router can resolve these. */
const EXTERNAL_HREF = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i;

const isRouted = (
  linkComponent: LinkComponent,
  href: string,
): linkComponent is NonNullable<LinkComponent> =>
  linkComponent !== null && !EXTERNAL_HREF.test(href);

/** What a link renders as: the link component, or an `<a>` without one or for an external address. */
export const linkTag = (linkComponent: LinkComponent, href: string): string | object =>
  isRouted(linkComponent, href) ? linkComponent : 'a';

/**
 * The one attribute that tag reads: `to` for a link component, `href` for an `<a>`. Never both,
 * even as undefined: an `href: undefined` falls through onto the link component's root and
 * overrides the href it renders from `to`, and a link without an href cannot be reached with Tab.
 */
export const linkAttrs = (linkComponent: LinkComponent, href: string) =>
  isRouted(linkComponent, href) ? { to: href } : { href };

interface ButtonRootProps {
  to: string | Record<string, unknown> | null;
  href: string | null;
  type: 'button' | 'submit' | 'reset';
  linkComponent: LinkComponent;
}

/**
 * What a button that may be a link renders as, and the attribute that goes with it. `to` is the
 * link component's when there is one; `href` is a plain address, so it always renders an `<a>`.
 */
export const buttonRoot = ({ to, href, type, linkComponent }: ButtonRootProps) => {
  if (to !== null && linkComponent !== null) return { tag: linkComponent, attrs: { to } };
  if (to !== null || href !== null) return { tag: 'a', attrs: { href: to ?? href } };
  return { tag: linkComponent ?? 'button', attrs: { type } };
};
