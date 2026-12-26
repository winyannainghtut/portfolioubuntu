import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

let root;
let blog;

const POSTS = {
    'older-post.md': '---\r\ntitle: "Quoted: Title"\r\ndate: 2025-01-05\r\nexcerpt: \'Short summary\'\r\n---\r\n\r\nBody text.\r\n',
    'newer-post.md': `---\ntitle: Newer\ndate: 2026-03-01\n---\n${'word '.repeat(400)}`,
    'no-front-matter.md': '# Heading\n\nJust *some* `text`.',
    'README.md': '# Not a post',
    'notes.txt': 'Not a post either',
};

beforeAll(async () => {
    root = mkdtempSync(path.join(tmpdir(), 'blog-test-'));
    const posts = path.join(root, 'public', 'blog', 'posts');
    mkdirSync(posts, { recursive: true });
    Object.entries(POSTS).forEach(([name, text]) => writeFileSync(path.join(posts, name), text));

    // lib/blog resolves the posts directory from the cwd when it is first loaded
    const cwd = vi.spyOn(process, 'cwd').mockReturnValue(root);
    blog = await import('../../lib/blog');
    cwd.mockRestore();
});

afterAll(() => rmSync(root, { recursive: true, force: true }));

describe('getAllPosts', () => {
    it('lists markdown posts newest first, skipping README and other files', () => {
        expect(blog.getAllPosts().map((post) => post.slug)).toEqual(['newer-post', 'older-post', 'no-front-matter']);
    });

    it('reads quoted front matter from CRLF files', () => {
        expect(blog.getPostBySlug('older-post')).toEqual({
            slug: 'older-post',
            title: 'Quoted: Title',
            date: '2025-01-05',
            excerpt: 'Short summary',
            readingTime: 1,
            content: '\nBody text.\n',
        });
    });

    it('estimates reading time from the word count', () => {
        expect(blog.getPostBySlug('newer-post').readingTime).toBe(2);
    });

    it('derives a title, date and excerpt without front matter', () => {
        const post = blog.getPostBySlug('no-front-matter');
        expect(post.title).toBe('No Front Matter');
        expect(post.date).toBe('');
        expect(post.excerpt).toBe('Heading\n\nJust some text....');
    });
});

describe('getPostBySlug', () => {
    it('returns null for an unknown slug', () => {
        expect(blog.getPostBySlug('nope')).toBeNull();
    });
});

describe('a heading that repeats the title', () => {
    const contentOf = (body, title = 'My Post') => blog.parsePost('my-post.md', `---\ntitle: ${title}\n---\n${body}`).content;

    it.each([
        ['an ATX heading', '\n# My Post\n\nBody'],
        ['different case, closing hashes and a full stop', '# my post. #\n\nBody'],
        ['inline markdown', '# **My** [Post](https://example.com)\n\nBody'],
        ['an underlined heading', 'My Post\n=======\n\nBody'],
    ])('is dropped: %s', (_, body) => {
        expect(contentOf(body).trim()).toBe('Body');
    });

    it.each([
        ['a different first heading', '# Welcome\n\nBody'],
        ['a second-level heading', '## My Post\n\nBody'],
        ['a later heading', 'Intro\n\n# My Post\n\nBody'],
        ['a code block', '    # My Post\n\nBody'],
    ])('is not dropped: %s', (_, body) => {
        expect(contentOf(body)).toBe(body);
    });

    it('stays out of the excerpt', () => {
        expect(blog.parsePost('my-post.md', '# My Post\n\nBody').excerpt).toBe('Body...');
    });
});

describe('toIsoDate', () => {
    it('converts a front matter date', () => {
        expect(blog.toIsoDate('2026-02-13')).toBe('2026-02-13T00:00:00.000Z');
    });

    it.each(['', undefined, 'soon', '2026-13-45'])('returns null instead of throwing for %j', (date) => {
        expect(blog.toIsoDate(date)).toBeNull();
    });
});
