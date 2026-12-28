import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';

/**
 * Closing a panel that hangs from a button (I9kProfileMenu, I9kMenu): on
 * Escape, on a press or keyboard focus outside `root`, and on focus moving
 * into an iframe. The component owns `isOpen` and what `close` reports.
 */
export function useDisclosurePanel(
  isOpen: Readonly<Ref<boolean>>,
  close: () => void,
  trigger: Readonly<Ref<HTMLElement | null>>,
) {
  const root = ref<HTMLElement | null>(null);

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !isOpen.value) return;
    close();
    trigger.value?.focus();
  };

  // Tab past the last item, or Shift+Tab before the button, closes the panel.
  // A press on something unfocusable has no relatedTarget; the outside-press
  // listener handles that.
  const handleFocusout = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null;
    if (next && root.value && !root.value.contains(next)) close();
  };

  const handleOutsidePress = (event: Event) => {
    if (root.value && !root.value.contains(event.target as Node)) close();
  };

  // A press inside a cross-origin iframe, such as a video player, never reaches
  // this document, and no focusout names it; the window losing focus to the
  // iframe is what can be heard.
  const handleWindowBlur = () => {
    if (document.activeElement instanceof HTMLIFrameElement) close();
  };

  // Escape is heard on the document too: Safari and Firefox on macOS do not
  // focus a clicked button, so after a mouse open a key goes to the body, never
  // through the root. A key that starts inside the root closes the panel there
  // first, and the document's call then finds it already closed.
  const listenWhileOpen = (open: boolean) => {
    if (typeof document === 'undefined') return;
    if (open) {
      document.addEventListener('pointerdown', handleOutsidePress);
      document.addEventListener('keydown', handleKeydown);
      window.addEventListener('blur', handleWindowBlur);
    } else {
      document.removeEventListener('pointerdown', handleOutsidePress);
      document.removeEventListener('keydown', handleKeydown);
      window.removeEventListener('blur', handleWindowBlur);
    }
  };

  watch(isOpen, listenWhileOpen);

  // A menu mounted already open (v-model:open starting true) never sees isOpen
  // change, so it starts listening here instead.
  onMounted(() => listenWhileOpen(isOpen.value));

  onBeforeUnmount(() => listenWhileOpen(false));

  // For a control inside the panel: it is hidden with the panel, so focus goes
  // back to the button instead of falling to the body, as Escape does.
  const closeAndRefocus = () => {
    close();
    trigger.value?.focus();
  };

  return { root, handleKeydown, handleFocusout, closeAndRefocus };
}
