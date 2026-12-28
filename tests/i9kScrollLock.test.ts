import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KeepAlive, defineComponent, h, nextTick, ref } from 'vue';

import { useI9kScrollLock } from '../src/composables/i9kScrollLock';
import { pageScrolls } from './fixtures/pageScroll';

const mounted: { unmount: () => void }[] = [];

// Something that opens over the page, such as a modal or a menu.
function mountHolder() {
  let lock!: (lock: boolean) => void;
  const Holder = defineComponent(() => {
    lock = useI9kScrollLock();
    return () => h('div');
  });
  const wrapper = mount(Holder, { attachTo: document.body });
  mounted.push(wrapper);

  return { lock, unmount: () => wrapper.unmount() };
}

afterEach(() => {
  while (mounted.length) mounted.pop()!.unmount();
  document.documentElement.removeAttribute('style');
  document.body.removeAttribute('style');
  vi.restoreAllMocks();
});

describe('useI9kScrollLock', () => {
  it('keeps the page still until the last holder lets go, in whatever order they do', () => {
    const [drawer, modal] = [mountHolder(), mountHolder()];
    expect(pageScrolls()).toBe(true);

    drawer.lock(true);
    modal.lock(true);
    drawer.lock(false);
    expect(pageScrolls()).toBe(false);

    modal.lock(false);
    expect(pageScrolls()).toBe(true);
  });

  it('counts a holder once, however often it locks', () => {
    const { lock } = mountHolder();
    lock(true);
    lock(true);
    lock(false);
    lock(false);
    expect(pageScrolls()).toBe(true);

    lock(true);
    expect(pageScrolls()).toBe(false);
  });

  it('lets go when it unmounts, but only of its own lock', () => {
    const [open, closed] = [mountHolder(), mountHolder()];
    open.lock(true);

    closed.unmount();
    expect(pageScrolls()).toBe(false);

    open.unmount();
    expect(pageScrolls()).toBe(true);

    // A late call, from something the holder was still waiting for.
    open.lock(true);
    expect(pageScrolls()).toBe(true);
  });

  it("holds over the site's own overflow and leaves it as it was", () => {
    const { lock } = mountHolder();
    document.body.style.overflow = 'scroll';

    lock(true);
    expect(pageScrolls()).toBe(false);
    expect(document.body.style.overflow).toBe('scroll');

    lock(false);
    expect(document.body.style.overflow).toBe('scroll');
    expect(pageScrolls()).toBe(true);
  });

  // A menu item that opens the site's own search, which saves and restores the overflow it finds.
  it('does not mix with a lock the site takes over while ours is held', () => {
    const { lock } = mountHolder();
    lock(true);
    const saved = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    lock(false);
    expect(pageScrolls()).toBe(false);

    document.body.style.overflow = saved;
    expect(pageScrolls()).toBe(true);
  });

  it('lets go while <KeepAlive> has its page away, and holds on again when it returns', async () => {
    let lock!: (lock: boolean) => void;
    const Lesson = defineComponent(() => {
      lock = useI9kScrollLock();
      return () => h('p', 'Lesson');
    });
    const Other = defineComponent(() => () => h('p', 'Other'));
    const page = ref(Lesson);
    mounted.push(mount(() => h(KeepAlive, null, { default: () => h(page.value) })));

    lock(true);
    page.value = Other;
    await nextTick();
    expect(pageScrolls()).toBe(true);
    lock(true);
    expect(pageScrolls()).toBe(true);

    page.value = Lesson;
    await nextTick();
    expect(pageScrolls()).toBe(false);
  });

  // Which of the two scrolls the page follows from the CSS specification: <html>'s overflow counts
  // if it has any, and <body>'s otherwise. Locking the other one as well would unstick a header.
  it.each([
    { html: '', body: '', locked: ['BODY'] },
    { html: '', body: 'hidden auto', locked: ['BODY'] },
    { html: 'hidden auto', body: '', locked: ['HTML'] },
    { html: 'clip visible', body: 'clip visible', locked: ['HTML'] },
    { html: 'hidden auto', body: 'hidden auto', locked: ['HTML', 'BODY'] },
  ])('locks what scrolls the page: html "$html", body "$body"', ({ html, body, locked }) => {
    const { lock } = mountHolder();
    document.documentElement.style.overflow = html;
    document.body.style.overflow = body;
    pageScrolls();

    lock(true);
    const hidden = [document.documentElement, document.body].filter(
      (element) => getComputedStyle(element).overflow === 'hidden',
    );
    expect(hidden.map((element) => element.tagName)).toEqual(locked);
  });

  it.each([
    { name: 'keeps the space of a scrollbar', width: window.innerWidth - 15, gutter: 'stable' },
    { name: 'adds no space where there is none', width: window.innerWidth, gutter: 'auto' },
  ])('$name', ({ width, gutter }) => {
    const { lock } = mountHolder();
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(width);
    pageScrolls();
    const read = () =>
      getComputedStyle(document.documentElement).getPropertyValue('scrollbar-gutter');

    lock(true);
    expect(read()).toBe(gutter);

    lock(false);
    expect(read()).toBe('auto');
  });
});
