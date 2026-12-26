import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AboutWinYan, { displayAboutWinYan } from '../../components/apps/winyan';
import { links } from '../../data/resume';

vi.mock('next/router', () => ({ useRouter: () => ({ basePath: '' }) }));
vi.mock('next/link', () => import('./next-link-mock'));

beforeEach(() => localStorage.clear());

const heading = (name) => screen.queryByRole('heading', { name });
// The nav is rendered twice: the desktop sidebar first, then the mobile menu
const sidebarItem = (name) => screen.getAllByRole('button', { name })[0];
const menuItem = (name) => screen.getAllByRole('button', { name })[1];
const menuToggle = () => screen.getByRole('button', { name: 'Sections menu' });

describe('About app navigation', () => {
    it('changes section on click, not on focus', () => {
        render(displayAboutWinYan());
        fireEvent.focus(sidebarItem('Experience'));
        expect(heading('Work Experience')).toBeNull();

        fireEvent.click(sidebarItem('Experience'));
        expect(heading('Work Experience')).not.toBeNull();
        expect(sidebarItem('Experience').getAttribute('aria-current')).toBe('page');
        expect(sidebarItem('About Me').hasAttribute('aria-current')).toBe(false);
        expect(localStorage.getItem('about-section')).toBe('experience');
    });

    it('reopens on the last section, or on About if it is unknown', () => {
        localStorage.setItem('about-section', 'skills');
        const { unmount } = render(<AboutWinYan />);
        expect(heading('Technical Skills')).not.toBeNull();
        unmount();

        localStorage.setItem('about-section', 'gone');
        render(<AboutWinYan />);
        expect(sidebarItem('About Me').getAttribute('aria-current')).toBe('page');
    });

    it('closes the mobile menu after a section is chosen', () => {
        render(<AboutWinYan />);
        expect(menuToggle().getAttribute('aria-expanded')).toBe('false');
        fireEvent.click(menuToggle());
        expect(menuToggle().getAttribute('aria-expanded')).toBe('true');

        fireEvent.click(menuItem('Education'));
        expect(menuToggle().getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(menuToggle());
        expect(heading('Education')).not.toBeNull();
    });

    it('closes the mobile menu with Escape', () => {
        render(<AboutWinYan />);
        fireEvent.click(menuToggle());
        fireEvent.keyDown(menuItem('Skills'), { key: 'Escape' });
        expect(menuToggle().getAttribute('aria-expanded')).toBe('false');
    });

    it('offers the PDF as links, for phones that cannot show it inline', () => {
        render(<AboutWinYan />);
        fireEvent.click(sidebarItem('Resume'));
        const url = links.resume.replace('.', '');
        expect(screen.getByRole('link', { name: 'Open PDF' }).getAttribute('href')).toBe(url);
        expect(screen.getByRole('link', { name: 'Download' }).hasAttribute('download')).toBe(true);
        expect(screen.getByTitle(/Resume$/).getAttribute('src')).toBe(url);
    });
});
