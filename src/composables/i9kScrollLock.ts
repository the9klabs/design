import { onActivated, onDeactivated, onScopeDispose } from 'vue';

// Styled by the utilities layer of the shared stylesheet, with `!important`. The site's own
// `overflow` is therefore never touched: a site that locks the page itself, before or after us,
// cannot undo our lock, nor save our value and put it back once we are done.
const LOCK = 'data-i9k-scroll-lock';
const GUTTER = 'data-i9k-scroll-lock-gutter';

// Every open modal, menu and drawer on the page. Only touched in the browser.
const holders = new Set<object>();

function lockPage() {
  const { documentElement: root, body } = document;
  const rootStyle = getComputedStyle(root);

  // A scrollbar that takes up space goes away with the scrolling. Its space is kept, or the page
  // would jump sideways.
  if (
    window.innerWidth > root.clientWidth &&
    rootStyle.getPropertyValue('scrollbar-gutter') === 'auto'
  ) {
    root.setAttribute(GUTTER, '');
  }

  // The page scrolls by <html>'s overflow if it has one of its own, and by <body>'s if not. Under
  // such an <html>, <body> needs the lock only if it is a scroll box too: turning it into one
  // would unstick a sticky header.
  const rootHasOverflow = /auto|scroll|hidden|clip/.test(rootStyle.overflow);
  const bodyIsScrollBox = /auto|scroll|hidden/.test(getComputedStyle(body).overflow);
  if (rootHasOverflow) root.setAttribute(LOCK, '');
  if (!rootHasOverflow || bodyIsScrollBox) body.setAttribute(LOCK, '');
}

function unlockPage() {
  for (const element of [document.documentElement, document.body]) {
    element.removeAttribute(LOCK);
    element.removeAttribute(GUTTER);
  }
}

function setHolding(holder: object, holding: boolean) {
  const before = holders.size;
  if (holding) holders.add(holder);
  else holders.delete(holder);

  if (!before && holders.size) lockPage();
  if (before && !holders.size) unlockPage();
}

/**
 * Keeps the page from scrolling behind a modal, menu or drawer: call the returned function with
 * `true` as it opens and `false` as it closes. All of them share one lock, so the page scrolls
 * again once the last one lets go, in whatever order they close. One that unmounts, or whose page
 * <KeepAlive> takes away, lets go by itself.
 */
export function useI9kScrollLock() {
  const holder = {};
  let wanted = false;
  let away = false;
  const update = () => setHolding(holder, wanted && !away);
  const leave = () => {
    away = true;
    update();
  };

  onScopeDispose(leave);
  onDeactivated(leave);
  onActivated(() => {
    away = false;
    update();
  });

  return (lock: boolean) => {
    wanted = lock;
    update();
  };
}
