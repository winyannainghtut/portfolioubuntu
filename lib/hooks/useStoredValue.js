import { useSyncExternalStore } from 'react';
import * as storage from '../storage';

// Holds values that couldn't be saved, so the desktop still works when storage is unavailable
const unsaved = new Map();
const listeners = new Set();

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};

export function readStored(key) {
    return unsaved.has(key) ? unsaved.get(key) : storage.get(key);
}

export function writeStored(key, value) {
    if (storage.set(key, value)) unsaved.delete(key);
    else unsaved.set(key, String(value));
    listeners.forEach((listener) => listener());
}

/**
 * The stored string for `key` (null if missing), re-rendering when writeStored changes it.
 * It is null while the pre-rendered HTML hydrates, so server and client markup match.
 */
export function useStoredValue(key) {
    return useSyncExternalStore(subscribe, () => readStored(key), () => null);
}
