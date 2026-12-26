import { describe, expect, it } from 'vitest';
import { HOME_PATH, displayPath, homeDirectory, nodeAt, resolvePath } from '../../data/filesystem';

const parts = (cwd, input) => resolvePath(cwd, input)?.parts;

describe('nodeAt', () => {
    it('returns home for no segments', () => {
        expect(nodeAt([])).toBe(homeDirectory);
    });

    it('walks down to files', () => {
        expect(nodeAt(['resume.txt'])).toMatchObject({ name: 'resume.txt', type: 'file' });
        expect(nodeAt(['projects']).type).toBe('dir');
    });

    it('returns null for missing paths and for paths through a file', () => {
        expect(nodeAt(['nope'])).toBeNull();
        expect(nodeAt(['resume.txt', 'x'])).toBeNull();
    });
});

describe('resolvePath', () => {
    it('treats empty input and ~ as home', () => {
        expect(resolvePath(['projects'], '')).toEqual({ parts: [], node: homeDirectory });
        expect(resolvePath(['projects'], '~')).toEqual({ parts: [], node: homeDirectory });
        expect(resolvePath(['projects'])).toEqual({ parts: [], node: homeDirectory });
    });

    it('resolves relative, ~/ and absolute home paths', () => {
        expect(parts([], 'projects')).toEqual(['projects']);
        expect(parts([], './projects/')).toEqual(['projects']);
        expect(parts(['projects'], '~/skills')).toEqual(['skills']);
        expect(parts(['projects'], `${HOME_PATH}/skills`)).toEqual(['skills']);
        expect(parts(['projects'], HOME_PATH)).toEqual([]);
    });

    it('stops .. at home', () => {
        expect(parts([], '..')).toEqual([]);
        expect(parts([], '../../..')).toEqual([]);
        expect(parts(['projects'], '../../../experience')).toEqual(['experience']);
    });

    it('rejects paths outside home and paths that do not exist', () => {
        expect(resolvePath([], '/')).toBeNull();
        expect(resolvePath([], '/etc/passwd')).toBeNull();
        expect(resolvePath([], `${HOME_PATH}-other`)).toBeNull();
        expect(resolvePath([], 'nope')).toBeNull();
        expect(resolvePath([], 'resume.txt/x')).toBeNull();
    });

    it('does not mutate the cwd it is given', () => {
        const cwd = ['projects'];
        resolvePath(cwd, '../skills');
        expect(cwd).toEqual(['projects']);
    });

    it('resolves a locked directory but nothing inside it', () => {
        const { node } = resolvePath([], 'personal-documents');
        expect(node).toMatchObject({ type: 'dir', locked: true, children: [] });
        expect(resolvePath([], 'personal-documents/secret')).toBeNull();
    });
});

describe('displayPath', () => {
    it('prefixes ~', () => {
        expect(displayPath([])).toBe('~');
        expect(displayPath(['projects'])).toBe('~/projects');
    });
});
