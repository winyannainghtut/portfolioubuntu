/**
 * Focuses an app's main field (also marked `data-autofocus`) as the app mounts. App code arrives
 * lazily, so the visitor may be elsewhere by then: only focus while the app's window holds focus.
 * Otherwise the window focuses the marked field itself when it next gets focus.
 */
export function focusOnMount(element) {
    const owner = element.closest('.opened-window');
    if (!owner || owner.contains(document.activeElement)) element.focus({ preventScroll: true });
}
