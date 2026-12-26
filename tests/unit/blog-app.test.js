import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { displayBlog } from '../../components/apps/blog';
import { setPendingPost } from '../../lib/deep-link';

const POSTS = [
    { slug: 'one', title: 'Post one', date: '2026-01-02', readingTime: 1, excerpt: 'First', content: 'Body of one' },
    { slug: 'two', title: 'Post two', date: '2026-01-01', readingTime: 1, excerpt: 'Second', content: 'Body of two' },
];

// next/dynamic doesn't load under the vmThreads pool; the post renderer is its only use here
vi.mock('next/dynamic', async () => {
    const { default: PostContent } = await import('../../components/blog/PostContent');
    return { default: () => PostContent };
});

beforeEach(() => vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => POSTS }))));
afterEach(() => vi.unstubAllGlobals());

describe('Blog app', () => {
    it('lists posts as buttons and moves focus between the list and a post', async () => {
        render(displayBlog());
        fireEvent.click(await screen.findByRole('button', { name: 'Post two' }));

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Post two');
        expect(await screen.findByText('Body of two')).not.toBeNull();
        const back = screen.getByRole('button', { name: 'Back to Posts' });
        expect(document.activeElement).toBe(back);

        fireEvent.click(back);
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Post two' }));
    });

    it('opens a deep-linked post without taking focus', async () => {
        setPendingPost('one');
        render(displayBlog());
        expect(await screen.findByText('Body of one')).not.toBeNull();
        expect(document.activeElement).toBe(document.body);
    });
});
