/** Modal controller. The supplied markup must contain overlay, content and close button. */
export function createModal(options = {}) {
  const settings = { selector: '#modal', overlayClass: 'modal-overlay', contentClass: 'modal-content',
    closeButtonSelector: '.modal-close', onOpen() {}, onClose() {}, ...options };
  const modal = document.querySelector(settings.selector);
  const overlay = modal?.querySelector('.' + settings.overlayClass);
  const content = modal?.querySelector('.' + settings.contentClass);
  const closeButton = modal?.querySelector(settings.closeButtonSelector);
  if (!overlay || !content || !closeButton) throw new Error('Incomplete modal markup');
  let isOpen = false;
  function open() {
    // Guard against repeated callbacks when the dialog is already open.
    if (isOpen) return;
    modal.classList.add('is-open');
    isOpen = true;
    settings.onOpen();
  }
  function close() {
    if (!isOpen) return;
    modal.classList.remove('is-open');
    isOpen = false;
    settings.onClose();
  }
  function keydown(event) {
    if (event.key === 'Escape' && isOpen) close();
  }
  // Register stable handlers once so they can be removed during teardown.
  overlay.addEventListener('click', close);
  closeButton.addEventListener('click', close);
  document.addEventListener('keydown', keydown);
  return {
    open, close,
    // Use text by default to avoid parsing untrusted markup.
    setContent(value) { content.textContent = value; },
    isOpen: () => isOpen,
    destroy() {
      close();
      overlay.removeEventListener('click', close);
      closeButton.removeEventListener('click', close);
      document.removeEventListener('keydown', keydown);
    }
  };
}
