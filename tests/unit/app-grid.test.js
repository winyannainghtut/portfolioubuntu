import { describe, expect, it } from 'vitest';
import { frequentApps, recordLaunch, searchApps } from '../../lib/app-grid';

const apps = [{ id: 'terminal', title: 'Terminal' }, { id: 'trash', title: 'Trash' }, { id: 'blog', title: 'Blog' }];
const ids = (list) => list.map((app) => app.id);

describe('searchApps', () => {
    it('matches titles without regard to case', () => {
        expect(ids(searchApps(apps, ' TER '))).toEqual(['terminal']);
    });

    it('depends only on the query, so deleting letters widens the results', () => {
        expect(ids(searchApps(apps, 'term'))).toEqual(['terminal']);
        expect(ids(searchApps(apps, 't'))).toEqual(['terminal', 'trash']);
        expect(searchApps(apps, '')).toEqual(apps);
        expect(searchApps(apps, 'zzz')).toEqual([]);
    });
});

describe('frequent apps', () => {
    it('counts launches, most frequent first, without changing the input', () => {
        const first = recordLaunch([], 'blog');
        const second = recordLaunch(recordLaunch(first, 'trash'), 'trash');
        expect(second).toEqual([{ id: 'trash', frequency: 2 }, { id: 'blog', frequency: 1 }]);
        expect(first).toEqual([{ id: 'blog', frequency: 1 }]);
    });

    it('can be searched, and skips apps that no longer exist', () => {
        const records = [{ id: 'trash', frequency: 3 }, { id: 'gone', frequency: 2 }, { id: 'blog', frequency: 1 }];
        expect(ids(frequentApps(apps, records))).toEqual(['trash', 'blog']);
        expect(ids(searchApps(frequentApps(apps, records), 'bl'))).toEqual(['blog']);
    });

    it('tolerates junk in storage', () => {
        expect(recordLaunch('junk', 'blog')).toEqual([{ id: 'blog', frequency: 1 }]);
        expect(frequentApps(apps, { junk: true })).toEqual([]);
    });
});
