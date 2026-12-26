import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Calc from '../../components/apps/calc';
import Chrome from '../../components/apps/chrome';
import Files from '../../components/apps/files';
import Settings from '../../components/apps/settings';
import Spotify from '../../components/apps/spotify';
import Tars from '../../components/apps/tars';
import Terminal from '../../components/apps/terminal';
import Trash from '../../components/apps/trash';
import VsCode from '../../components/apps/vscode';
import { HOME_SRC } from '../../lib/browser-url';
import * as storage from '../../lib/storage';
import { WALLPAPERS } from '../../lib/wallpapers';
import { links, projects } from '../../data/resume';

vi.mock('next/router', () => ({ useRouter: () => ({ basePath: '' }) }));

beforeEach(() => window.localStorage.clear());

const button = (name) => screen.getByRole('button', { name });

it.each(Object.entries({ Calc, Chrome, Files, Settings, Spotify, Tars, Terminal, Trash, VsCode }))('%s renders without props', (_, App) => {
    expect(render(<App />).container.firstChild).not.toBeNull();
});

describe('Calc', () => {
    it('keeps taking keys after a button is clicked', () => {
        render(<Calc />);
        const seven = button('7');
        fireEvent.click(seven);
        expect(seven.isConnected).toBe(true); // not remounted, so it keeps focus
        fireEvent.keyDown(seven, { key: '3' });
        expect(screen.getByRole('status').textContent).toBe('73');
    });

    it('names its symbol buttons', () => {
        render(<Calc />);
        ['Clear all', 'Toggle sign', 'Percent', 'Divide', 'Multiply', 'Subtract', 'Add', 'Decimal point', 'Equals']
            .forEach((name) => expect(button(name)).toBeTruthy());
    });

    it('leaves browser shortcuts alone', () => {
        render(<Calc />);
        expect(fireEvent.keyDown(button('7'), { key: '-', ctrlKey: true })).toBe(true);
    });
});

describe('Chrome', () => {
    const bar = () => screen.getByRole('textbox', { name: 'Address and search bar' });
    const frame = () => screen.getByTitle('Ubuntu Chrome Browser');
    const go = (value) => {
        fireEvent.change(bar(), { target: { value } });
        fireEvent.keyDown(bar(), { key: 'Enter' });
    };

    it('does not show the framing parameter', () => {
        render(<Chrome />);
        go('google.com/search?q=terraform');
        expect(frame().getAttribute('src')).toBe('https://google.com/search?q=terraform&igu=1');
        expect(bar().value).toBe('https://google.com/search?q=terraform');
        expect(screen.getByRole('link', { name: 'Open in new tab' }).getAttribute('href')).toBe(bar().value);
    });

    it('remembers the page and returns home', () => {
        const first = render(<Chrome />);
        go('example.com');
        first.unmount();
        render(<Chrome />);
        expect(bar().value).toBe('https://example.com/');
        fireEvent.click(button('Home page'));
        expect(frame().getAttribute('src')).toBe(HOME_SRC);
        expect(storage.get('chrome-url')).toBe(HOME_SRC);
    });

    it('reloads the frame', () => {
        render(<Chrome />);
        const before = frame();
        fireEvent.click(button('Reload page'));
        expect(frame()).not.toBe(before);
    });

    it('never frames a script address', () => {
        storage.set('chrome-url', 'javascript:alert(1)');
        render(<Chrome />);
        expect(frame().getAttribute('src')).toBe(HOME_SRC);
        go('javascript:alert(1)');
        expect(frame().getAttribute('src')).toBe(HOME_SRC);
    });
});

describe('Trash', () => {
    it('empties and restores', () => {
        render(<Trash />);
        expect(button('Restore').disabled).toBe(true);
        fireEvent.click(button('Empty'));
        expect(screen.getByText('Trash is Empty')).toBeTruthy();
        expect(screen.queryByText('node_modules')).toBeNull();
        expect(button('Empty').disabled).toBe(true);
        expect(storage.get('trash-empty')).toBe('true');
        fireEvent.click(button('Restore'));
        expect(screen.getByText('node_modules')).toBeTruthy();
        expect(storage.get('trash-empty')).toBe('false');
    });

    it('remembers that it was emptied', () => {
        storage.set('trash-empty', true);
        render(<Trash />);
        expect(screen.getByText('Trash is Empty')).toBeTruthy();
    });
});

describe('Settings', () => {
    it('labels every wallpaper', () => {
        render(<Settings />);
        const names = screen.getAllByRole('button').map((each) => each.getAttribute('aria-label'));
        expect(names).toEqual(Object.values(WALLPAPERS).map(({ label }) => `Wallpaper: ${label}`));
        expect(new Set(names).size).toBe(names.length);
    });

    it('selects on click, not on focus', () => {
        const change = vi.fn();
        const [chosen, next] = Object.keys(WALLPAPERS);
        render(<Settings currBgImgName={chosen} changeBackgroundImage={change} />);
        expect(screen.getAllByRole('button', { pressed: true })).toEqual([button(`Wallpaper: ${WALLPAPERS[chosen].label}`)]);
        const other = button(`Wallpaper: ${WALLPAPERS[next].label}`);
        fireEvent.focus(other);
        expect(change).not.toHaveBeenCalled();
        fireEvent.click(other);
        expect(change).toHaveBeenCalledWith(next);
    });
});

describe('Files', () => {
    const pointer = (coarse) => {
        window.matchMedia = vi.fn(() => ({ matches: coarse }));
    };
    const item = (name) => document.querySelector(`[data-name="${name}"]`);
    const [{ repo }] = projects;

    it('selects on click and opens on double click with a mouse', () => {
        pointer(false);
        render(<Files />);
        fireEvent.click(item('projects'), { detail: 1 });
        expect(item('projects')).not.toBeNull();
        fireEvent.doubleClick(item('projects'));
        expect(item(repo)).not.toBeNull();
    });

    it('opens on a single tap with a touch screen', () => {
        pointer(true);
        render(<Files />);
        fireEvent.click(item('projects'), { detail: 1 });
        expect(item(repo)).not.toBeNull();
    });

    it('opens a link once for a double tap', () => {
        pointer(true);
        const openWindow = vi.spyOn(window, 'open').mockReturnValue(null);
        render(<Files />);
        fireEvent.click(item('resume.pdf'), { detail: 1 });
        fireEvent.click(item('resume.pdf'), { detail: 2 });
        fireEvent.doubleClick(item('resume.pdf'));
        expect(openWindow).toHaveBeenCalledTimes(1);
    });
});

describe('Tars', () => {
    it('answers offline with clickable addresses, without rendering HTML', () => {
        const { container } = render(<Tars />);
        const input = screen.getByRole('textbox', { name: 'Message TARS' });
        const typed = '<img src=x> how can I contact? https://example.com';
        fireEvent.change(input, { target: { value: typed } });
        fireEvent.submit(input.closest('form'));

        const log = screen.getByRole('log');
        expect(log.getAttribute('aria-live')).toBe('polite');
        expect(log.textContent).toContain(typed);
        expect(log.querySelector('img')).toBeNull();
        const hrefs = [...log.querySelectorAll('a')].map((a) => a.getAttribute('href'));
        expect(hrefs).toEqual([`mailto:${links.email}`, links.linkedin, links.gitlab]);
    });
});
