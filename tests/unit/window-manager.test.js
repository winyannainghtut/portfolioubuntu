import { describe, expect, it } from 'vitest';
import { dockObstructions, focusedWindow, initialWindows, windowReducer, zIndexOf } from '../../lib/window-manager';

// Every state is frozen, so a reducer that mutates its input fails the test
function freeze(value) {
    if (value && typeof value === 'object') {
        Object.values(value).forEach(freeze);
        Object.freeze(value);
    }
    return value;
}

const run = (actions, state = initialWindows) =>
    actions.reduce((current, [type, id, extra]) => freeze(windowReducer(current, { type, id, ...extra })), freeze(state));

const three = () => run([['open', 'a'], ['open', 'b'], ['open', 'c']]);

describe('open', () => {
    it('puts the new window on top and focuses it', () => {
        const state = three();
        expect(state.stack).toEqual(['a', 'b', 'c']);
        expect(focusedWindow(state)).toBe('c');
        expect(state.windows.c).toMatchObject({ minimised: false, maximised: false, closing: false });
    });

    it('never stacks an app twice, however fast it is asked', () => {
        const state = run([['open', 'a'], ['open', 'a'], ['open', 'a']]);
        expect(state.stack).toEqual(['a']);
        expect(run([['close', 'a'], ['remove', 'a']], state)).toEqual(initialWindows);
    });

    it('can open maximised', () => {
        expect(run([['open', 'a', { maximised: true }]]).windows.a.maximised).toBe(true);
    });

    it('brings back a minimised window as it was', () => {
        const state = run([['maximise', 'a'], ['minimise', 'a'], ['open', 'a']], three());
        expect(state.windows.a).toMatchObject({ minimised: false, maximised: true });
        expect(focusedWindow(state)).toBe('a');
    });

    it('ignores the maximised flag for a window that is already open', () => {
        expect(run([['open', 'a'], ['open', 'a', { maximised: true }]]).windows.a.maximised).toBe(false);
    });
});

describe('focus and z-order', () => {
    it('keeps the other windows in the order they were last used', () => {
        const state = run([['focus', 'a']], three());
        expect(state.stack).toEqual(['b', 'c', 'a']);
        expect(zIndexOf(state, 'a')).toBeGreaterThan(zIndexOf(state, 'c'));
        expect(zIndexOf(state, 'c')).toBeGreaterThan(zIndexOf(state, 'b'));
    });

    it('returns the same state when nothing changes', () => {
        const state = three();
        expect(windowReducer(state, { type: 'focus', id: 'c' })).toBe(state);
        expect(windowReducer(state, { type: 'focus', id: 'nope' })).toBe(state);
        expect(windowReducer(state, { type: 'overlap', id: 'a', overlaps: false })).toBe(state);
        expect(windowReducer(state, { type: 'nonsense', id: 'a' })).toBe(state);
    });

    it('does not focus a minimised or closing window', () => {
        const minimised = run([['minimise', 'a']], three());
        expect(windowReducer(minimised, { type: 'focus', id: 'a' })).toBe(minimised);
        const closing = run([['close', 'a']], three());
        expect(windowReducer(closing, { type: 'focus', id: 'a' })).toBe(closing);
    });

    it('has no focus when nothing is visible', () => {
        expect(focusedWindow(initialWindows)).toBeNull();
        expect(focusedWindow(run([['open', 'a'], ['minimise', 'a']]))).toBeNull();
    });
});

describe('minimise and restore', () => {
    it('hands focus to the most recently used window', () => {
        const state = run([['focus', 'a'], ['minimise', 'a']], three());
        expect(focusedWindow(state)).toBe('c');
    });

    it('restores on top', () => {
        const state = run([['minimise', 'b'], ['restore', 'b']], three());
        expect(state.windows.b.minimised).toBe(false);
        expect(focusedWindow(state)).toBe('b');
    });
});

describe('maximise', () => {
    it('toggles the flag and raises the window', () => {
        const maximised = run([['maximise', 'a']], three());
        expect(maximised.windows.a.maximised).toBe(true);
        expect(focusedWindow(maximised)).toBe('a');
        expect(run([['unmaximise', 'a']], maximised).windows.a.maximised).toBe(false);
    });
});

describe('close', () => {
    it('moves focus at once and removes the window after its animation', () => {
        const closing = run([['close', 'c']], three());
        expect(focusedWindow(closing)).toBe('b');
        expect(closing.windows.c.closing).toBe(true);

        const closed = run([['remove', 'c']], closing);
        expect(closed.stack).toEqual(['a', 'b']);
        expect(closed.windows.c).toBeUndefined();
    });

    it('keeps a window that was reopened while closing', () => {
        const state = run([['close', 'c'], ['open', 'c'], ['remove', 'c']], three());
        expect(state.windows.c.closing).toBe(false);
        expect(focusedWindow(state)).toBe('c');
    });
});

describe('dock obstructions', () => {
    it('lists visible windows that are maximised or over the dock', () => {
        const state = run([['maximise', 'a'], ['overlap', 'b', { overlaps: true }]], three());
        expect(dockObstructions(state).sort()).toEqual(['a', 'b']);
        expect(dockObstructions(run([['minimise', 'a'], ['close', 'b']], state))).toEqual([]);
    });
});
