import { describe, expect, it } from 'vitest';
import { addFolder, readFolders } from '../../lib/desktop-folders';

const read = (value) => readFolders(JSON.stringify(value));

describe('addFolder', () => {
    it('trims the name and builds a prefixed id', () => {
        expect(addFolder([], '  My Stuff ')).toEqual([{ id: 'new-folder-my-stuff', name: 'My Stuff' }]);
    });

    it('rejects blank names', () => {
        const folders = [];
        expect(addFolder(folders, '')).toBe(folders);
        expect(addFolder(folders, '   ')).toBe(folders);
        expect(addFolder(folders, undefined)).toBe(folders);
    });

    it('numbers duplicate names like a file manager, without changing the input', () => {
        const one = addFolder([], 'docs');
        const two = addFolder(one, 'docs');
        const three = addFolder(two, 'docs');
        expect(three.map((folder) => folder.name)).toEqual(['docs', 'docs (2)', 'docs (3)']);
        expect(new Set(three.map((folder) => folder.id)).size).toBe(3);
        expect(one).toHaveLength(1);
    });

    it('keeps ids unique when different names share a slug', () => {
        const folders = addFolder(addFolder([], 'a b'), 'a-b');
        expect(folders.map((folder) => folder.id)).toEqual(['new-folder-a-b', 'new-folder-a-b-2']);
    });
});

describe('readFolders', () => {
    it('accepts stored ids with and without the prefix', () => {
        expect(read([{ id: 'new-folder-x', name: 'x' }, { id: 'y', name: 'y' }])).toEqual([
            { id: 'new-folder-x', name: 'x' },
            { id: 'new-folder-y', name: 'y' },
        ]);
    });

    it('is stable across reloads', () => {
        const once = read([{ id: 'new-folder-x', name: 'x' }]);
        expect(read(once)).toEqual(once);
    });

    it('cleans up duplicates and blanks stored by older versions', () => {
        const stored = [{ id: 'new-folder-x', name: 'x' }, { id: 'new-folder-x', name: 'x' }, { id: 'new-folder-', name: '' }, null];
        expect(read(stored).map((folder) => folder.name)).toEqual(['x', 'x (2)']);
    });

    it('returns nothing for missing or corrupt data', () => {
        expect(readFolders(null)).toEqual([]);
        expect(readFolders('{oops')).toEqual([]);
        expect(read({ not: 'a list' })).toEqual([]);
    });
});
