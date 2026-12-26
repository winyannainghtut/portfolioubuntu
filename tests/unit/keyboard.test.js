import { describe, expect, it } from 'vitest';
import { isUnlockKey, shortcutFor } from '../../lib/keyboard';

describe('shortcutFor', () => {
    it.each([
        [{ key: 't', ctrlKey: true, altKey: true }, 'open-terminal'],
        [{ key: 'W', ctrlKey: true, altKey: true }, 'close-window'],
        [{ key: 'F1', altKey: true }, 'toggle-apps'],
        [{ key: 'Escape' }, 'escape'],
        [{ key: 't' }, null],
        [{ key: 'F1' }, null],
    ])('maps %o to %s', (event, shortcut) => {
        expect(shortcutFor(event)).toBe(shortcut);
    });
});

describe('isUnlockKey', () => {
    it.each(['a', 'Enter', ' ', 'Escape', 'ArrowUp', 'Tab'])('unlocks on %j', (key) => {
        expect(isUnlockKey({ key })).toBe(true);
    });

    it.each([
        { key: 'Shift' }, { key: 'Control' }, { key: 'Meta' }, { key: 'Alt' }, { key: 'F5' }, { key: 'F12' },
        { key: 'Enter', repeat: true }, { key: 'r', ctrlKey: true }, { key: 'r', metaKey: true }, { key: 'Tab', altKey: true },
    ])('leaves %o to the browser', (event) => {
        expect(isUnlockKey(event)).toBe(false);
    });
});
