// Eenvoudige, app-brede dialogen en toasts zonder externe libraries.
let dialogListener = null;
let toastListener = null;

export const setDialogListener = (fn) => (dialogListener = fn);
export const setToastListener = (fn) => (toastListener = fn);

/** await confirmDialog({ title, message, confirmLabel, danger }) → true/false */
export function confirmDialog(opts) {
  return new Promise((resolve) => {
    if (!dialogListener) return resolve(window.confirm(opts.message || opts.title));
    dialogListener({ kind: 'confirm', ...opts, resolve });
  });
}

/** await promptDialog({ title, defaultValue }) → string of null */
export function promptDialog(opts) {
  return new Promise((resolve) => {
    if (!dialogListener) return resolve(window.prompt(opts.title, opts.defaultValue || ''));
    dialogListener({ kind: 'prompt', ...opts, resolve });
  });
}

export function toast(message, tone = 'default') {
  toastListener?.({ id: Math.random(), message, tone });
}

export function haptic(pattern = 12) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* niet ondersteund */
  }
}
