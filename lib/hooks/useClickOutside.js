import { useEffect, useRef } from 'react';

/**
 * Calls `handler(event)` for mouse or touch presses outside `ref.current`.
 * Returns a function that stops listening (for class components).
 */
export function listenClickOutside(ref, handler) {
    const onPress = (event) => {
        if (ref.current && !ref.current.contains(event.target)) handler(event);
    };
    document.addEventListener('mousedown', onPress);
    document.addEventListener('touchstart', onPress, { passive: true });
    return () => {
        document.removeEventListener('mousedown', onPress);
        document.removeEventListener('touchstart', onPress);
    };
}

/** Hook form of listenClickOutside. `handler` may be a new function on every render. */
export function useClickOutside(ref, handler) {
    const latest = useRef(handler);
    useEffect(() => {
        latest.current = handler;
    });
    useEffect(() => listenClickOutside(ref, (event) => latest.current(event)), [ref]);
}
