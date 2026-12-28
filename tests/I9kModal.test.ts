import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { KeepAlive, Suspense, defineComponent, h, nextTick, ref } from 'vue';

import I9kModal from '../src/components/I9kModal.vue';
import I9kToaster from '../src/components/I9kToaster.vue';
import { createI9kToaster } from '../src/composables/i9kToaster';
import { pageScrolls } from './fixtures/pageScroll';

const mounted: { unmount: () => void }[] = [];

afterEach(() => {
  // Unmount, not just clear the body: a mounted modal keeps its document
  // keydown listener, which would leak into later tests.
  while (mounted.length) mounted.pop()!.unmount();
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

function mountModal(props: Record<string, unknown> = {}, slots: Record<string, string> = {}) {
  const wrapper = mount(I9kModal, {
    props: { title: 'Edit module', closeLabel: 'Close dialog', ...props },
    slots: { default: '<input name="title" />', ...slots },
    attachTo: document.body,
  });
  mounted.push(wrapper);
  return wrapper;
}

describe('I9kModal', () => {
  it('renders no content while closed', () => {
    const wrapper = mountModal();
    expect(wrapper.get('dialog').attributes('open')).toBeUndefined();
    expect(wrapper.find('input').exists()).toBe(false);
  });

  it('opens labelled by its title and described by its description', async () => {
    const wrapper = mountModal({ open: true, description: 'Both languages are required.' });
    await wrapper.vm.$nextTick();
    const dialog = wrapper.get('dialog');
    expect(dialog.attributes('open')).toBeDefined();
    const title = wrapper.get('h2');
    expect(title.text()).toBe('Edit module');
    expect(dialog.attributes('aria-labelledby')).toBe(title.attributes('id'));
    expect(wrapper.get(`#${dialog.attributes('aria-describedby')}`).text()).toBe(
      'Both languages are required.',
    );
    expect(wrapper.find('input').exists()).toBe(true);
  });

  it('asks to close from its labelled close button', async () => {
    const wrapper = mountModal({ open: true });
    await wrapper.vm.$nextTick();
    const close = wrapper.get('[data-i9k-modal-close]');
    expect(close.attributes('aria-label')).toBe('Close dialog');
    await close.trigger('click');
    expect(wrapper.emitted('update:open')).toEqual([[false]]);
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('asks to close on Escape (the dialog cancel event) and prevents the native close', async () => {
    const wrapper = mountModal({ open: true });
    await wrapper.vm.$nextTick();
    const event = new Event('cancel', { cancelable: true });
    wrapper.get('dialog').element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(wrapper.emitted('update:open')).toEqual([[false]]);
  });

  it('ignores Escape and disables the close button while not dismissible', async () => {
    const wrapper = mountModal({ open: true, dismissible: false });
    await wrapper.vm.$nextTick();
    expect(wrapper.get('[data-i9k-modal-close]').attributes('disabled')).toBeDefined();
    wrapper.get('dialog').element.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(wrapper.emitted('update:open')).toBeUndefined();
  });

  it('does not close when the backdrop (the dialog element itself) is clicked', async () => {
    const wrapper = mountModal({ open: true });
    await wrapper.vm.$nextTick();
    await wrapper.get('dialog').trigger('click');
    expect(wrapper.emitted('update:open')).toBeUndefined();
  });

  it('closes when the parent sets open to false and returns focus to the opener', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const wrapper = mountModal({ open: false });
    await wrapper.setProps({ open: true });
    await wrapper.vm.$nextTick();
    (wrapper.get('input').element as HTMLInputElement).focus();
    expect(document.activeElement).not.toBe(opener);
    await wrapper.setProps({ open: false });
    await wrapper.vm.$nextTick();
    expect(wrapper.get('dialog').attributes('open')).toBeUndefined();
    expect(document.activeElement).toBe(opener);
    expect(wrapper.emitted('update:open')).toBeUndefined();
  });

  it('keeps the page from scrolling only while it is open', async () => {
    const wrapper = mountModal();
    expect(pageScrolls()).toBe(true);

    await wrapper.setProps({ open: true });
    await wrapper.vm.$nextTick();
    expect(pageScrolls()).toBe(false);

    await wrapper.setProps({ open: false });
    await wrapper.vm.$nextTick();
    expect(pageScrolls()).toBe(true);
  });

  it('lets the page scroll again when it unmounts while open', async () => {
    const wrapper = mountModal({ open: true });
    await wrapper.vm.$nextTick();
    wrapper.unmount();
    expect(pageScrolls()).toBe(true);
  });

  it('renders the footer slot', async () => {
    const wrapper = mountModal({ open: true }, { footer: '<button>Save</button>' });
    await wrapper.vm.$nextTick();
    expect(wrapper.get('footer button').text()).toBe('Save');
  });

  it('cancels an Escape keydown while not dismissible, so the browser never starts a close', async () => {
    const wrapper = mountModal({ open: true, dismissible: false });
    await wrapper.vm.$nextTick();
    const blocked = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
      bubbles: true,
    });
    document.dispatchEvent(blocked);
    expect(blocked.defaultPrevented).toBe(true);

    await wrapper.setProps({ dismissible: true });
    const allowed = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
      bubbles: true,
    });
    document.dispatchEvent(allowed);
    expect(allowed.defaultPrevented).toBe(false);
  });
});

// jsdom has no showModal/close, so the tests above run the attribute fallback.
// These install stand-ins that behave like a browser: close() removes `open`
// and queues the `close` event as a task.
describe('I9kModal with a native dialog', () => {
  const prototype = HTMLDialogElement.prototype as {
    showModal?: () => void;
    close?: () => void;
  };

  beforeEach(() => {
    Object.defineProperty(prototype, 'showModal', {
      configurable: true,
      value: vi.fn(function (this: HTMLDialogElement) {
        if (!this.isConnected) {
          throw new DOMException('The element is not in a Document.', 'InvalidStateError');
        }
        this.setAttribute('open', '');
      }),
    });
    Object.defineProperty(prototype, 'close', {
      configurable: true,
      value: vi.fn(function (this: HTMLDialogElement) {
        if (!this.hasAttribute('open')) return;
        this.removeAttribute('open');
        setTimeout(() => this.dispatchEvent(new Event('close')), 0);
      }),
    });
  });

  afterEach(() => {
    while (mounted.length) mounted.pop()!.unmount();
    delete prototype.showModal;
    delete prototype.close;
    document.body.innerHTML = '';
  });

  const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

  // The browser closing the dialog on its own: `open` goes, then `close` fires.
  function browserClose(element: HTMLDialogElement) {
    element.removeAttribute('open');
    element.dispatchEvent(new Event('close'));
  }

  it('opens with showModal and closes with close', async () => {
    const wrapper = mountModal({ open: true });
    await wrapper.vm.$nextTick();
    expect(prototype.showModal).toHaveBeenCalledTimes(1);
    await wrapper.setProps({ open: false });
    await wrapper.vm.$nextTick();
    expect(prototype.close).toHaveBeenCalledTimes(1);
    await tick();
    expect(wrapper.emitted('update:open')).toBeUndefined();
  });

  it('forwards a browser-initiated close once, after a non-cancelable cancel', async () => {
    const wrapper = mountModal({ open: true });
    await wrapper.vm.$nextTick();
    const element = wrapper.get('dialog').element as HTMLDialogElement;
    element.dispatchEvent(new Event('cancel', { cancelable: false }));
    browserClose(element);
    expect(wrapper.emitted('update:open')).toEqual([[false]]);
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('shows the dialog again when the browser closes it but the parent keeps it open', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const wrapper = mountModal({ open: false, dismissible: false });
    await wrapper.setProps({ open: true });
    await wrapper.vm.$nextTick();
    const element = wrapper.get('dialog').element as HTMLDialogElement;

    browserClose(element);
    await wrapper.vm.$nextTick();
    expect(element.hasAttribute('open')).toBe(true);
    expect(wrapper.emitted('update:open')).toBeUndefined();

    // Focus still returns to the original opener, not to whatever was
    // focused when the dialog was shown again.
    (wrapper.get('input').element as HTMLInputElement).focus();
    await wrapper.setProps({ open: false });
    await wrapper.vm.$nextTick();
    expect(document.activeElement).toBe(opener);
  });

  it('lets the page scroll again when the parent accepts a close by the browser', async () => {
    const wrapper = mountModal({ open: true });
    await wrapper.vm.$nextTick();
    browserClose(wrapper.get('dialog').element as HTMLDialogElement);
    await wrapper.setProps({ open: false });
    await wrapper.vm.$nextTick();
    expect(pageScrolls()).toBe(true);
  });

  // A dialog taken out of the document keeps its `open` attribute but is no longer modal.
  it('lets go of the page while <KeepAlive> has it away, and is shown again as it returns', async () => {
    const close = vi.fn();
    const Editor = defineComponent(
      () => () =>
        h(I9kModal, { open: true, title: 'Edit', dismissible: false, 'onUpdate:open': close }),
    );
    const Other = defineComponent(() => () => h('p', 'Other page'));
    const page = ref(Editor);
    mounted.push(
      mount(() => h(KeepAlive, null, { default: () => h(page.value) }), {
        attachTo: document.body,
      }),
    );
    await tick();
    expect(prototype.showModal).toHaveBeenCalledTimes(1);

    page.value = Other;
    await tick();
    await tick();
    const escape = new KeyboardEvent('keydown', { key: 'Escape', cancelable: true });
    document.dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(false);
    expect(pageScrolls()).toBe(true);

    page.value = Editor;
    await tick();
    expect(prototype.showModal).toHaveBeenCalledTimes(2);
    expect(document.querySelector('dialog')?.hasAttribute('open')).toBe(true);
    expect(pageScrolls()).toBe(false);
    expect(close).not.toHaveBeenCalled();
  });

  it('does not show a dialog that left the page before the queued show ran', async () => {
    const wrapper = mountModal({ open: false });
    (wrapper.get('dialog').element as HTMLDialogElement).remove();
    await wrapper.setProps({ open: true });
    await wrapper.vm.$nextTick();
    expect(prototype.showModal).not.toHaveBeenCalled();
  });

  // A route change in an app: the old page stays mounted under <Suspense>
  // while the next one loads, and re-rendering the modal then (here its
  // `dismissible` coming back once a save ends) leaves Vue a ref update that
  // runs after the old page is gone, so `close` from hide() finds the removed
  // <dialog> again. It must not be shown again: showModal() throws on it.
  it('never shows again a dialog its page left while open', async () => {
    const pages: Record<string, () => void> = {};
    const page = ref('a');
    const dismissible = ref(true);
    const Page = defineComponent({
      props: { name: { type: String, required: true } },
      async setup(props) {
        await new Promise<void>((resolve) => (pages[props.name] = resolve));
        return () =>
          props.name === 'a'
            ? h(I9kModal, { open: true, title: 'Quiz', dismissible: dismissible.value })
            : h('p', 'Next page');
      },
    });
    const app = mount(
      defineComponent(
        () => () =>
          h(Suspense, null, { default: () => h(Page, { name: page.value, key: page.value }) }),
      ),
      { attachTo: document.body },
    );
    mounted.push(app);
    await tick();
    pages.a!();
    await tick();
    const modal = app.getComponent(I9kModal);
    expect(prototype.showModal).toHaveBeenCalledTimes(1);

    dismissible.value = false;
    page.value = 'b';
    await tick();
    dismissible.value = true;
    await tick();
    pages.b!();
    await tick();
    await tick();

    expect(app.text()).toBe('Next page');
    expect(prototype.showModal).toHaveBeenCalledTimes(1);
    expect(modal.emitted('update:open')).toBeUndefined();
  });

  it('ignores a stale close queued before the parent reopened the dialog', async () => {
    const wrapper = mountModal({ open: true });
    await wrapper.vm.$nextTick();
    await wrapper.setProps({ open: false });
    await wrapper.vm.$nextTick();
    await wrapper.setProps({ open: true });
    await wrapper.vm.$nextTick();
    await tick();
    expect(wrapper.get('dialog').attributes('open')).toBeDefined();
    expect(wrapper.emitted('update:open')).toBeUndefined();
  });
});

describe('I9kModal toaster host', () => {
  it('renders no toaster when none is provided', async () => {
    const wrapper = mountModal({ open: true });
    await wrapper.vm.$nextTick();
    expect(wrapper.find('dialog .i9k-toaster').exists()).toBe(false);
  });

  it('shows notifications inside the open dialog, then back on the page', async () => {
    const toaster = createI9kToaster();
    const open = ref(true);
    const wrapper = mount(
      defineComponent({
        setup: () => () => [
          h(I9kToaster),
          h(I9kModal, { open: open.value, title: 'Edit' }, () => h('p', 'body')),
        ],
      }),
      { global: { plugins: [toaster] }, attachTo: document.body },
    );
    mounted.push(wrapper);
    await nextTick();
    toaster.show({ id: 'save', variant: 'error', message: 'Failed.' });
    await nextTick();
    expect(wrapper.findAll('dialog [data-i9k-toast="save"]')).toHaveLength(1);
    expect(wrapper.findAll('[data-i9k-toast="save"]')).toHaveLength(1);
    expect(wrapper.get('dialog [data-i9k-toaster-alert]').text()).toBe('Failed.');
    open.value = false;
    await nextTick();
    await nextTick();
    expect(wrapper.findAll('dialog [data-i9k-toast]')).toHaveLength(0);
    expect(wrapper.findAll('[data-i9k-toast="save"]')).toHaveLength(1);
  });

  describe('a toast raised in the same tick the modal closes', () => {
    function mountPageAndModal() {
      const toaster = createI9kToaster();
      const open = ref(true);
      const wrapper = mount(
        defineComponent({
          setup: () => () => [
            h('main', [h(I9kToaster)]),
            h(I9kModal, { open: open.value, title: 'Edit' }, () => h('p', 'body')),
          ],
        }),
        { global: { plugins: [toaster] }, attachTo: document.body },
      );
      mounted.push(wrapper);
      const pageAlert = () => wrapper.get('main [data-i9k-toaster-alert]').text();
      return { toaster, open, wrapper, pageAlert };
    }

    // The close settles: the re-render, the modal's deferred dialog.close(), and a macrotask.
    async function settle() {
      await nextTick();
      await nextTick();
      await new Promise((resolve) => setTimeout(resolve, 0));
      await nextTick();
    }

    it('is announced by the page once when raised after the close', async () => {
      const { toaster, open, wrapper, pageAlert } = mountPageAndModal();
      await nextTick();
      open.value = false;
      toaster.show({ variant: 'error', message: 'Failed.' });
      await settle();
      expect(wrapper.findAll('main [data-i9k-toast]')).toHaveLength(1);
      expect(pageAlert()).toBe('Failed.');
      expect(wrapper.findAll('main [data-i9k-toaster-alert] span')).toHaveLength(1);
    });

    it('is announced by the page once when raised before the close', async () => {
      const { toaster, open, wrapper, pageAlert } = mountPageAndModal();
      await nextTick();
      toaster.show({ variant: 'error', message: 'Failed.' });
      open.value = false;
      await settle();
      expect(wrapper.findAll('main [data-i9k-toast]')).toHaveLength(1);
      expect(pageAlert()).toBe('Failed.');
      expect(wrapper.findAll('main [data-i9k-toaster-alert] span')).toHaveLength(1);
    });

    it('is not announced again by the page when the modal announced it', async () => {
      const { toaster, open, wrapper, pageAlert } = mountPageAndModal();
      await nextTick();
      toaster.show({ variant: 'error', message: 'Failed.' });
      await nextTick();
      expect(wrapper.get('dialog [data-i9k-toaster-alert]').text()).toBe('Failed.');
      open.value = false;
      await settle();
      expect(wrapper.findAll('main [data-i9k-toast]')).toHaveLength(1);
      expect(pageAlert()).toBe('');
    });
  });

  it('renders the after slot inside the dialog, outside its card, only while open', async () => {
    const wrapper = mountModal({}, { after: '<a href="#forgot">Forgot your password?</a>' });
    expect(wrapper.find('a[href="#forgot"]').exists()).toBe(false);

    await wrapper.setProps({ open: true });
    await nextTick();
    const link = wrapper.get('a[href="#forgot"]');
    expect(link.element.closest('dialog')).toBe(wrapper.get('dialog').element);
    expect(link.element.closest('.i9k-modal__surface')).toBeNull();
    expect(link.element.closest('.i9k-modal__after')).not.toBeNull();
  });

  it('renders no after wrapper without the slot', async () => {
    const wrapper = mountModal({ open: true });
    await nextTick();
    expect(wrapper.find('.i9k-modal__after').exists()).toBe(false);
  });
});
