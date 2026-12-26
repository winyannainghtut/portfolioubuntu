const NATIVE_TARGETS = 'input, textarea, [contenteditable]:not([contenteditable="false"]), a[href]';

function isOnSelection(selection, x, y) {
    if (!selection || selection.isCollapsed || !String(selection).trim()) return false;
    for (let i = 0; i < selection.rangeCount; i++) {
        const rects = Array.from(selection.getRangeAt(i).getClientRects());
        if (rects.some((r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) return true;
    }
    return false;
}

/** Whether a right-click should get the browser's menu (text fields, links, selected text). */
export function usesNativeContextMenu({ target, clientX, clientY }, selection) {
    const element = target.closest ? target : target.parentElement;
    if (element?.closest(NATIVE_TARGETS)) return true;
    return isOnSelection(selection, clientX, clientY);
}

/** Opens at the pointer, flipping or shifting so the menu stays within the viewport. */
export function placeMenu({ x, y }, { width, height }, viewport) {
    const fit = (at, size, max) => Math.max(0, Math.min(at + size > max ? at - size : at, max - size));
    return { left: fit(x, width, viewport.width), top: fit(y, height, viewport.height) };
}
