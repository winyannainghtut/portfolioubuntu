import { useRef } from 'react';

/**
 * Pointer handlers for dragging with mouse, pen or touch (the element also needs `touch-none`).
 * `onStart(event)` returns the drag's starting data, or a falsy value to ignore the press;
 * `onMove({ dx, dy, startX }, data)` and `onEnd()` follow. The pointer is captured, so moving
 * over an iframe doesn't lose the drag.
 */
export function usePointerDrag({ onStart, onMove, onEnd }) {
    const drag = useRef(null);

    const finish = (event) => {
        if (drag.current?.pointerId !== event.pointerId) return;
        drag.current = null;
        onEnd?.();
    };

    return {
        onPointerDown: (event) => {
            if (event.button !== 0) return;
            const data = onStart(event);
            if (!data) return;
            drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, data };
            event.currentTarget.setPointerCapture?.(event.pointerId);
        },
        onPointerMove: (event) => {
            const current = drag.current;
            if (current?.pointerId !== event.pointerId) return;
            onMove({ dx: event.clientX - current.x, dy: event.clientY - current.y, startX: current.x }, current.data);
        },
        onPointerUp: finish,
        onPointerCancel: finish,
        onLostPointerCapture: finish,
        // Stops the browser starting a text selection or moving focus mid-drag
        onMouseDown: (event) => event.preventDefault(),
    };
}
