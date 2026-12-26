// Window state of the desktop. `stack` lists the open windows from bottom to top (least to most
// recently focused): focus and z-order are both derived from it, never stored separately.
export const initialWindows = { stack: [], windows: {} };

// Above the desktop icons (z-10), below the app grid, dock and menus (z-35 and up)
const BASE_Z_INDEX = 20;

const newWindow = { minimised: false, maximised: false, closing: false, overlapsDock: false };

const toTop = (stack, id) => (stack[stack.length - 1] === id ? stack : [...stack.filter((other) => other !== id), id]);

function update(state, id, changes) {
    const current = state.windows[id];
    if (Object.entries(changes).every(([key, value]) => current[key] === value)) return state;
    return { ...state, windows: { ...state.windows, [id]: { ...current, ...changes } } };
}

function raise(state, id) {
    const stack = toTop(state.stack, id);
    return stack === state.stack ? state : { ...state, stack };
}

/**
 * Actions are `{ type, id }`: open (`maximised` optional), close (starts the closing animation),
 * remove (drops a closed window), focus, minimise, restore, maximise, unmaximise,
 * overlap (`overlaps`).
 */
export function windowReducer(state, action) {
    const { type, id } = action;
    const current = state.windows[id];

    if (type === 'open') {
        const next = current
            ? { ...current, minimised: false, closing: false }
            : { ...newWindow, maximised: Boolean(action.maximised) };
        return { stack: toTop(state.stack, id), windows: { ...state.windows, [id]: next } };
    }

    if (!current) return state;

    switch (type) {
        case 'focus':
            return current.minimised || current.closing ? state : raise(state, id);
        case 'restore':
            return current.closing ? state : raise(update(state, id, { minimised: false }), id);
        case 'minimise':
            return update(state, id, { minimised: true });
        case 'maximise':
            return raise(update(state, id, { maximised: true }), id);
        case 'unmaximise':
            return raise(update(state, id, { maximised: false }), id);
        case 'overlap':
            return update(state, id, { overlapsDock: action.overlaps });
        case 'close':
            return update(state, id, { closing: true });
        case 'remove': {
            // Reopened while it was closing: keep it
            if (!current.closing) return state;
            const windows = { ...state.windows };
            delete windows[id];
            return { stack: state.stack.filter((other) => other !== id), windows };
        }
        default:
            return state;
    }
}

const isVisible = (win) => !win.minimised && !win.closing;

/** The topmost window that is neither minimised nor closing, or null. */
export function focusedWindow({ stack, windows }) {
    for (let i = stack.length - 1; i >= 0; i--) {
        if (isVisible(windows[stack[i]])) return stack[i];
    }
    return null;
}

export function zIndexOf({ stack }, id) {
    return BASE_Z_INDEX + stack.indexOf(id);
}

/** Ids of the visible windows covering the dock's side of the screen (the dock hides for them). */
export function dockObstructions({ stack, windows }) {
    return stack.filter((id) => isVisible(windows[id]) && (windows[id].maximised || windows[id].overlapsDock));
}
