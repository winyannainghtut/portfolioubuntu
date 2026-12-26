import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import NotFound from '../../pages/404';
import SiteLayout from '../../components/site/SiteLayout';

const route = vi.hoisted(() => ({ pathname: '/404' }));
vi.mock('next/router', () => ({ useRouter: () => ({ basePath: '', pathname: route.pathname }) }));
vi.mock('next/head', () => ({ default: () => null }));
vi.mock('next/link', () => import('./next-link-mock'));

const current = (name) => screen.getAllByRole('link', { name })[0].getAttribute('aria-current');

describe('SiteLayout', () => {
    it.each([
        ['/about', 'page', null],
        ['/blog', null, 'page'],
        ['/blog/[slug]', null, 'true'],
    ])('marks the current header link on %s', (pathname, about, blog) => {
        route.pathname = pathname;
        render(<SiteLayout />);
        expect(current('About')).toBe(about);
        expect(current('Blog')).toBe(blog);
    });

    it('can skip to the content', () => {
        render(<SiteLayout />);
        const target = screen.getByRole('link', { name: 'Skip to content' }).getAttribute('href').slice(1);
        expect(document.getElementById(target)).toBe(screen.getByRole('main'));
    });
});

describe('404 page', () => {
    it('names the missing path and links back into the site', () => {
        route.pathname = '/404';
        window.history.pushState({}, '', '/nope/<b>deep</b>');
        render(<NotFound />);
        expect(screen.getByText(/No such file or directory/).textContent).toContain('/nope/%3Cb%3Edeep%3C/b%3E');
        const main = within(screen.getByRole('main'));
        expect(['Open desktop', 'About', 'Blog'].map((name) => main.getByRole('link', { name }).getAttribute('href')))
            .toEqual(['/', '/about/', '/blog/']);
        expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    });
});
