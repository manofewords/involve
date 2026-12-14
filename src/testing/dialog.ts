/**
 * jsdom does not implement `HTMLDialogElement.showModal()` / `close()`.
 * This minimal stand-in toggles the `open` attribute and fires `close`, like a browser does.
 */
export function installDialogPolyfill(): void {
  const proto = HTMLDialogElement.prototype;
  if (typeof proto.showModal === 'function') {
    return;
  }
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement) {
    if (this.hasAttribute('open')) {
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    }
  };
}
