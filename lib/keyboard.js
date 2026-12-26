/**
 * Ubuntu-style desktop shortcuts. Alt+F4 can't be used: the OS closes the browser first.
 * Super is handled separately because it only counts when pressed and released on its own.
 */
export function shortcutFor(event) {
    const key = event.key.toLowerCase();

    if (event.ctrlKey && event.altKey && key === 't') return 'open-terminal';
    if (event.ctrlKey && event.altKey && key === 'w') return 'close-window';
    if (event.altKey && key === 'f1') return 'toggle-apps';
    if (key === 'escape') return 'escape';
    return null;
}

const MODIFIERS = ['Shift', 'Control', 'Alt', 'AltGraph', 'Meta', 'CapsLock', 'NumLock', 'ScrollLock'];

/**
 * Any plain key unlocks. Modifiers, browser shortcuts and F-keys are left to the browser, and
 * auto-repeat is ignored so the key that chose "Lock Screen" doesn't unlock it if held.
 */
export function isUnlockKey(event) {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return false;
    return !MODIFIERS.includes(event.key) && !/^F\d{1,2}$/.test(event.key);
}
