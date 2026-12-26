// Window geometry. `x`/`y` are pixels from the top-left of the window area (which starts below
// the top bar); `width`/`height` are percentages of the viewport, so windows scale with it.
// Maximising never changes these, which is what makes restore exact.

export const MIN_WIDTH = 240;
export const MIN_HEIGHT = 160;
export const START_POSITION = { x: 60, y: 10 };

// The window area starts this far down (the desktop's pt-8), so that much less fits below
const WINDOW_AREA_TOP = 32;
const DOCK_EDGE = 50;
// Windows with a configured size are never smaller than this share of the viewport
const MIN_START_PERCENT = 25;

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));

export function initialGeometry({ windowWidth, windowHeight }, viewportWidth) {
    let size = viewportWidth < 640 ? { width: 85, height: 60 } : { width: 60, height: 85 };
    if (windowWidth && windowHeight) {
        size = { width: Math.max(windowWidth, MIN_START_PERCENT), height: Math.max(windowHeight, MIN_START_PERCENT) };
    }
    return { ...START_POSITION, ...size };
}

export function sizeInPixels({ width, height }, viewport) {
    return { width: (width / 100) * viewport.width, height: (height / 100) * viewport.height };
}

export function moveWindow(start, { dx, dy }, viewport) {
    const size = sizeInPixels(start, viewport);
    return {
        ...start,
        x: clamp(start.x + dx, 0, viewport.width - size.width),
        y: clamp(start.y + dy, 0, viewport.height - size.height - WINDOW_AREA_TOP),
    };
}

/** Brings a window back into view after the viewport shrinks. Returns `geometry` itself if it fits. */
export function keepOnScreen(geometry, viewport) {
    const next = moveWindow(geometry, { dx: 0, dy: 0 }, viewport);
    return next.x === geometry.x && next.y === geometry.y ? geometry : next;
}

/** `edges` contains "e" (right edge), "s" (bottom edge) or both (corner). */
export function resizeWindow(start, { dx, dy }, edges, viewport) {
    const size = sizeInPixels(start, viewport);
    const next = { ...start };
    // A window that already is smaller than the minimum keeps its size as the lower limit
    if (edges.includes('e')) {
        const width = clamp(size.width + dx, Math.min(MIN_WIDTH, size.width), viewport.width - start.x);
        next.width = (width / viewport.width) * 100;
    }
    if (edges.includes('s')) {
        const height = clamp(size.height + dy, Math.min(MIN_HEIGHT, size.height), viewport.height - WINDOW_AREA_TOP - start.y);
        next.height = (height / viewport.height) * 100;
    }
    return next;
}

/** Where a maximised window goes when its title bar is dragged: restored size, under the pointer. */
export function restoreUnderPointer(geometry, pointerX, viewport) {
    const { width } = sizeInPixels(geometry, viewport);
    const x = clamp(pointerX - width * (pointerX / viewport.width), 0, viewport.width - width);
    return { ...geometry, x, y: 0 };
}

export function overlapsDock({ x }) {
    return x < DOCK_EDGE;
}
