// localStorage that never throws: it can be blocked (privacy settings, sandboxed iframes) or
// full, merely reading `window.localStorage` can raise, and stored JSON may be corrupt.

function attempt(action, fallback) {
    try {
        return action(window.localStorage);
    } catch {
        return fallback;
    }
}

/** The stored string, or `fallback` if the key is missing or storage is unavailable. */
export function get(key, fallback = null) {
    return attempt((storage) => storage.getItem(key), null) ?? fallback;
}

/** Stores `String(value)`. Returns false if it couldn't be saved. */
export function set(key, value) {
    return attempt((storage) => {
        storage.setItem(key, value);
        return true;
    }, false);
}

/** The parsed value, or `fallback` if the key is missing, unreadable, corrupt or `null`. */
export function getJSON(key, fallback = null) {
    return attempt((storage) => JSON.parse(storage.getItem(key)), null) ?? fallback;
}

/** Stores `value` as JSON. Returns false if it couldn't be saved. */
export function setJSON(key, value) {
    return attempt((storage) => {
        storage.setItem(key, JSON.stringify(value));
        return true;
    }, false);
}

/** Removes every key. Returns false if storage is unavailable. */
export function clear() {
    return attempt((storage) => {
        storage.clear();
        return true;
    }, false);
}
