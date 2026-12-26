import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as storage from '../../lib/storage';

beforeEach(() => window.localStorage.clear());

describe('strings', () => {
    it('returns the fallback for a missing key', () => {
        expect(storage.get('missing')).toBeNull();
        expect(storage.get('missing', 'x')).toBe('x');
    });

    it('stores values as strings, like localStorage', () => {
        expect(storage.set('flag', false)).toBe(true);
        expect(storage.get('flag', 'x')).toBe('false');
        storage.set('empty', '');
        expect(storage.get('empty', 'x')).toBe('');
    });

    it('clears every key', () => {
        storage.set('a', 1);
        expect(storage.clear()).toBe(true);
        expect(storage.get('a')).toBeNull();
    });
});

describe('JSON', () => {
    it('round-trips values', () => {
        expect(storage.setJSON('apps', [{ id: 'blog', frequency: 2 }])).toBe(true);
        expect(storage.getJSON('apps', [])).toEqual([{ id: 'blog', frequency: 2 }]);
        storage.setJSON('zero', 0);
        expect(storage.getJSON('zero', 5)).toBe(0);
    });

    it('returns the fallback for missing, corrupt or null values', () => {
        expect(storage.getJSON('missing', [])).toEqual([]);
        window.localStorage.setItem('bad', '{not json');
        expect(storage.getJSON('bad', [])).toEqual([]);
        window.localStorage.setItem('nothing', 'null');
        expect(storage.getJSON('nothing', [])).toEqual([]);
    });

    it('reports failure for values that cannot be serialised', () => {
        const circular = {};
        circular.self = circular;
        expect(storage.setJSON('loop', circular)).toBe(false);
    });
});

describe('unavailable storage', () => {
    const expectSafeFallbacks = () => {
        expect(storage.get('a', 'x')).toBe('x');
        expect(storage.set('a', 'b')).toBe(false);
        expect(storage.getJSON('a', 1)).toBe(1);
        expect(storage.setJSON('a', 1)).toBe(false);
        expect(storage.clear()).toBe(false);
    };

    it('never throws when reading window.localStorage is blocked', () => {
        vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
            throw new Error('SecurityError');
        });
        expectSafeFallbacks();
    });

    it('never throws when the storage methods fail', () => {
        const fail = () => {
            throw new Error('QuotaExceededError');
        };
        vi.spyOn(window, 'localStorage', 'get').mockReturnValue({ getItem: fail, setItem: fail, clear: fail });
        expectSafeFallbacks();
    });
});
