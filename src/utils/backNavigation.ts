/**
 * Lightweight LIFO back-button handler stack for inner modals/editors.
 * Lets Android hardware/gesture Back (and browser Back) close the innermost
 * dialog first instead of unexpectedly leaving the page or closing the app.
 */

type BackHandler = () => void;

const stack: BackHandler[] = [];

export function registerBackHandler(handler: BackHandler): () => void {
  stack.push(handler);
  return () => {
    const idx = stack.lastIndexOf(handler);
    if (idx !== -1) {
      stack.splice(idx, 1);
    }
  };
}

export function runTopBackHandler(): boolean {
  const top = stack[stack.length - 1];
  if (!top) return false;
  top();
  return true;
}

export function hasBackHandler(): boolean {
  return stack.length > 0;
}
